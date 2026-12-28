import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { auditDirectory, supplierDigest } from "../validate-directory.mjs";
import { projectProfile } from "./baseline.mjs";
import { runSql } from "./psql.mjs";

const sha256 = /^[0-9a-f]{64}$/;
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function exactKeys(object, keys) {
  return !!object && Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}

export function prepareExpansion(bytes, expectedSha256, now = new Date()) {
  const releaseSha256 = createHash("sha256").update(bytes).digest("hex");
  if (typeof expectedSha256 !== "string" || !sha256.test(expectedSha256) || expectedSha256 !== releaseSha256) {
    throw new Error("Expansion bytes do not match the approved release SHA-256");
  }
  const bundle = JSON.parse(bytes);
  if (!exactKeys(bundle, ["version", "id", "sourceSha256", "profiles", "approvals", "lastmod"]) ||
      bundle.version !== 1 || typeof bundle.id !== "string" || !slug.test(bundle.id) ||
      bundle.id.length > 100 || typeof bundle.sourceSha256 !== "string" || !sha256.test(bundle.sourceSha256) ||
      !Array.isArray(bundle.profiles) || bundle.profiles.length < 1 || bundle.profiles.length > 5000 ||
      !Array.isArray(bundle.approvals) || bundle.approvals.length !== bundle.profiles.length ||
      !bundle.lastmod || typeof bundle.lastmod !== "object" || Array.isArray(bundle.lastmod) ||
      Object.keys(bundle.lastmod).length !== bundle.profiles.length) {
    throw new Error("Invalid expansion bundle");
  }
  if (auditDirectory(bundle.profiles, bundle.approvals, now).quarantine.length) {
    throw new Error("Expansion includes profiles without valid and exact editorial approval");
  }
  const records = bundle.profiles.map((profile) => {
    const lastmod = bundle.lastmod[profile.slug];
    if (!profile.registry?.annual?.commune?.trim() || !profile.registry?.annual?.region?.trim() ||
        !profile.registry.activities.length || profile.slug === "search" || profile.slug.length > 160 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(lastmod ?? "") || !Number.isFinite(Date.parse(lastmod)) ||
        new Date(lastmod).toISOString().slice(0, 10) !== lastmod || lastmod > profile.reviewedAt) {
      throw new Error("Expansion requires registry activity, commune, region and explicit substantive lastmod");
    }
    const projection = projectProfile(profile);
    return { rut: projection.rut, slug: projection.slug, projection, profile_sha256: supplierDigest(profile), lastmod };
  });
  return { id: bundle.id, sourceSha256: bundle.sourceSha256, releaseSha256, records };
}

export async function writeExpansion(batch, { publishBatch = false } = {}) {
  const stage = await readFile(new URL("stage-expansion.sql", import.meta.url), "utf8");
  const publish = publishBatch ? await readFile(new URL("publish-expansion.sql", import.meta.url), "utf8") : "";
  const requirePriorStage = publishBatch ? `DO $$ BEGIN
    IF NOT EXISTS (SELECT FROM directory.expansion_batches WHERE id = (SELECT payload->>'id' FROM expansion_input)) THEN
      RAISE EXCEPTION 'Stage the exact expansion before publication';
    END IF;
  END $$;` : "";
  const csv = `"${JSON.stringify(batch).replaceAll('"', '""')}"`;
  const publicationCount = publishBatch ? `
SELECT CASE WHEN EXISTS (
  SELECT FROM directory.expansion_publications WHERE batch_id = (SELECT payload->>'id' FROM expansion_input)
) THEN 0 ELSE (SELECT count(*) FROM expansion_rows) END;
` : "";
  const result = runSql(`BEGIN;
CREATE TEMP TABLE expansion_input (payload jsonb NOT NULL);
\\copy expansion_input FROM STDIN WITH (FORMAT csv)
${csv}
\\.
CREATE TEMP TABLE expansion_rows AS
SELECT record.* FROM expansion_input, jsonb_to_recordset(payload->'records')
AS record(rut text, slug text, projection jsonb, profile_sha256 text, lastmod date);
${requirePriorStage}
${stage}
${publicationCount}
${publish}
COMMIT;
`);
  return publishBatch ? Number(result.trim()) : undefined;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , file, digest, option] = process.argv;
  if (!file || !digest || (option && option !== "--stage")) throw new Error("Pass bundle, approved SHA-256 and optionally --stage");
  const batch = prepareExpansion(await readFile(file), digest);
  if (option === "--stage") {
    await writeExpansion(batch);
  }
  console.log(JSON.stringify({ id: batch.id, candidates: batch.records.length, staged: option === "--stage" }));
}
