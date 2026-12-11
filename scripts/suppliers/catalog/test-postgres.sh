#!/usr/bin/env bash
set -euo pipefail
pgbin="${PGBIN:-$(pg_config --bindir)}"
cluster="$(mktemp -d /tmp/ruka-catalog-test.XXXXXX)"
trap '"$pgbin/pg_ctl" -D "$cluster/db" -m fast -w stop >/dev/null 2>&1 || true; rm -rf -- "$cluster"' EXIT
"$pgbin/initdb" -D "$cluster/db" --locale=C.UTF-8 --auth=trust >/dev/null
"$pgbin/pg_ctl" -D "$cluster/db" -o "-k $cluster -h ''" -l "$cluster/postgres.log" -w start
unset PGHOSTADDR PGSERVICE PGOPTIONS
export PGHOST="$cluster" PGUSER="$(id -un)" PGDATABASE=supplier_directory PGPORT=5432 PGSSLMODE=disable
createdb "$PGDATABASE"
psql -Xq -v ON_ERROR_STOP=1 -f scripts/suppliers/catalog/migrations/*_create_directory.sql
psql -Xq -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE test_catalog_importer LOGIN IN ROLE directory_importer;
CREATE ROLE test_catalog_reader LOGIN IN ROLE directory_reader;
SQL
PGUSER=test_catalog_importer node scripts/suppliers/catalog/import.mjs
psql -Xq -v ON_ERROR_STOP=1 -f scripts/suppliers/catalog/migrations/*_index_directory_search.sql
PGUSER=test_catalog_importer node scripts/suppliers/catalog/import.mjs
PGUSER=test_catalog_reader PG_CATALOG_SEARCH_TEST=1 node --test services/supplier-directory/postgres.test.mjs
PGUSER=test_catalog_reader node scripts/suppliers/catalog/verify.mjs
psql -Xq -v ON_ERROR_STOP=1 -f scripts/suppliers/catalog/migrations/*_stage_directory_expansion.sql
node --input-type=module - "$cluster" <<'JS'
import { readFileSync, writeFileSync } from "node:fs";
import { supplierDigest } from "./scripts/suppliers/validate-directory.mjs";
const cluster = process.argv[2];
const [baseline] = JSON.parse(readFileSync("config/supplier-profiles.json", "utf8"));
const [approval] = JSON.parse(readFileSync("config/supplier-approvals.json", "utf8"));
const profiles = {
  approved: { ...baseline, name: "Catálogo de prueba", slug: "qa-expansion", rut: "70.000.000-1" },
  altered: { ...baseline, name: "Cambio prueba", slug: "qa-expansion", rut: "70.000.000-1" },
  conflict: { ...baseline, slug: "qa-rut-conflict" },
};
for (const [variant, profile] of Object.entries(profiles)) {
  writeFileSync(`${cluster}/${variant}.json`, JSON.stringify({
    version: 1, id: variant === "conflict" ? "qa-conflict" : "qa-synthetic",
    sourceSha256: "0".repeat(64), profiles: [profile],
    approvals: [{ ...approval, slug: profile.slug, sha256: supplierDigest(profile) }],
    lastmod: { [profile.slug]: baseline.reviewedAt },
  }));
}
JS
stage() {
  local file="$cluster/$1.json" digest
  digest="$(sha256sum "$file" | cut -d' ' -f1)"
  PGUSER=test_catalog_importer node scripts/suppliers/catalog/expansion.mjs "$file" "$digest" --stage
}
render_digest="$(sha256sum "$cluster/approved.json" | cut -d' ' -f1)"
node scripts/suppliers/catalog/render-expansion.mjs "$cluster/approved.json" "$render_digest" "$cluster/rendered"
test -s "$cluster/rendered/proveedores/qa-expansion/index.html"
test -s "$cluster/rendered/supplier-data/qa-expansion.json"
stage approved
stage approved
if stage altered > "$cluster/altered.log" 2>&1; then exit 1; fi
rg -q 'Previously staged expansion differs' "$cluster/altered.log"
if stage conflict > "$cluster/conflict.log" 2>&1; then exit 1; fi
rg -q 'Expansion conflicts with a published supplier identity' "$cluster/conflict.log"
if PGUSER=test_catalog_reader psql -Xq -v ON_ERROR_STOP=1 -c 'SELECT * FROM directory.expansion_candidates'; then exit 1; fi
psql -XAt -v ON_ERROR_STOP=1 -c "SELECT (SELECT count(*) FROM directory.expansion_batches) = 1 AND (SELECT count(*) FROM directory.expansion_candidates) = 1 AND NOT EXISTS (SELECT FROM directory.public_suppliers WHERE slug = 'qa-expansion')" | rg '^t$'
if PGUSER=test_catalog_reader psql -Xq -v ON_ERROR_STOP=1 -c 'SELECT * FROM directory.sources_audit LIMIT 1'; then exit 1; fi
if PGUSER=test_catalog_reader psql -Xq -v ON_ERROR_STOP=1 -c "INSERT INTO directory.supplier_categories VALUES ('forbidden')"; then exit 1; fi
if PGUSER=test_catalog_importer psql -Xq -v ON_ERROR_STOP=1 -c 'DELETE FROM directory.suppliers'; then exit 1; fi
psql -Xq -v ON_ERROR_STOP=1 -c "UPDATE directory.suppliers SET name = 'Drift' WHERE slug = 'colun'"
if PGUSER=test_catalog_importer node scripts/suppliers/catalog/import.mjs > "$cluster/drift.log" 2>&1; then exit 1; fi
rg -q 'Catalog differs from the reviewed baseline' "$cluster/drift.log"
psql -XAt -v ON_ERROR_STOP=1 -c "SELECT count(*) = 1000 AND count(DISTINCT rut) = 1000 AND count(DISTINCT slug) = 1000 FROM directory.suppliers" | rg '^t$'
