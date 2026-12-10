import { readFile } from "node:fs/promises";
import { readBaseline } from "./baseline.mjs";
import { runSql } from "./psql.mjs";

const { records, release } = await readBaseline();
const imports = await readFile(new URL("import.sql", import.meta.url), "utf8");

// CSV COPY preserves JSON escapes without placing data in SQL or arguments.
const csv = records.map((record) => `"${JSON.stringify(record).replaceAll('"', '""')}"`).join("\n");
runSql(`BEGIN;
CREATE TEMP TABLE staged_payload (payload jsonb NOT NULL);
\\copy staged_payload FROM STDIN WITH (FORMAT csv)
${csv}
\\.
CREATE TEMP TABLE staged_suppliers AS
SELECT record.*
FROM staged_payload, jsonb_to_record(payload) AS record(
  rut text, slug text, legal_name text, name text, aliases text[], activities jsonb,
  commune text, region text, website text, category text, reviewed_at date,
  release_id text, dataset_sha256 text, profile_sha256 text
);
${imports}
COMMIT;
`);
console.log(`Verified ${records.length} suppliers from ${release.id}`);
