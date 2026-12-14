import assert from "node:assert/strict";
import { readBaseline, projectProfile } from "./baseline.mjs";
import { runSql } from "./psql.mjs";
import { loadArtifacts } from "../poc/artifacts.mjs";

const { profiles } = await readBaseline();
const { render } = await loadArtifacts();
const rows = JSON.parse(runSql("SELECT coalesce(jsonb_agg(p), '[]'::jsonb) FROM directory.public_suppliers p;"));
assert.equal(rows.length, profiles.length);
const bySlug = new Map(rows.map((row) => [row.slug, row]));
assert.equal(bySlug.size, profiles.length);
for (const profile of profiles) {
  const row = bySlug.get(profile.slug);
  assert.deepEqual(row, projectProfile(profile), `Catalog projection differs for ${profile.slug}`);
  const fromDatabase = {
    ...profile,
    rut: row.rut.replace(/\B(?=(\d{3})+-)/g, "."),
    slug: row.slug,
    legalName: row.legal_name,
    name: row.name,
    aliases: row.aliases,
    website: row.website,
    category: row.category,
    reviewedAt: row.reviewed_at,
  };
  if (profile.registry) {
    fromDatabase.registry = {
      ...profile.registry,
      activities: row.activities.map((activity, index) => ({
        ...profile.registry.activities[index], ...activity,
      })),
      annual: profile.registry.annual && {
        ...profile.registry.annual, commune: row.commune, region: row.region,
      },
    };
  }
  assert.ok(render(fromDatabase) === render(profile), `HTML differs for ${profile.slug}`);
}
console.log(`Verified PostgreSQL projection and complete HTML for ${profiles.length} original URLs`);
