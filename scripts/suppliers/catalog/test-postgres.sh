#!/usr/bin/env bash
set -euo pipefail
pgbin="${PGBIN:-$(pg_config --bindir)}"
cluster="$(mktemp -d /tmp/ruka-catalog-test.XXXXXX)"
api_pid=
vite_pid=
cleanup() {
  for pid in "$vite_pid" "$api_pid"; do
    if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
  done
  "$pgbin/pg_ctl" -D "$cluster/db" -m fast -w stop >/dev/null 2>&1 || true
  rm -rf -- "$cluster"
}
trap cleanup EXIT
trap 'exit 130' INT TERM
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
if [[ "${1:-}" == --serve ]]; then
  node scripts/suppliers/generate-directory.mjs
  token="$(node -p 'require("node:crypto").randomBytes(24).toString("hex")')"
  PGUSER=test_catalog_reader SUPPLIER_API_TOKEN="$token" HOST=127.0.0.1 PORT=8787 \
    node services/supplier-directory/server.mjs &
  api_pid=$!
  SUPPLIER_API_TOKEN="$token" SUPPLIER_DEV_API_ORIGIN=http://127.0.0.1:8787 \
    node_modules/.bin/vite --host 127.0.0.1 --port 8081 --strictPort &
  vite_pid=$!
  wait -n "$api_pid" "$vite_pid"
  exit
fi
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
node --input-type=module - "$cluster" <<'JS'
import { readFileSync, writeFileSync } from "node:fs";
const cluster = process.argv[2];
const [published] = JSON.parse(readFileSync("config/supplier-profiles.json", "utf8"));
writeFileSync(`${cluster}/v3.json`, JSON.stringify([
  { rut: published.rut.replaceAll(".", ""), legalName: published.legalName },
  { rut: "50000000-7", legalName: "Proveedor de prueba SpA" },
]));
JS
v3_digest="$(sha256sum "$cluster/v3.json" | cut -d' ' -f1)"
PGUSER=test_catalog_importer node scripts/suppliers/catalog/v3-candidates.mjs \
  "$cluster/v3.json" "$v3_digest" --exclude-published > "$cluster/v3.csv"
test "$(cat "$cluster/v3.csv")" = "$(printf 'rut\n50000000-7')"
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

psql -Xq -v ON_ERROR_STOP=1 -f scripts/suppliers/catalog/migrations/*_activate_directory_expansion.sql
cat > "$cluster/fixture-fetch.mjs" <<'JS'
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const { supplierSitemapFiles } = await import(pathToFileURL(`${process.cwd()}/scripts/suppliers/supplier-sitemaps.mjs`));
const profiles = JSON.parse(await readFile("config/supplier-profiles.json", "utf8"));
const { entries } = JSON.parse(await readFile(`${process.env.EXPANSION_TEST_OUTPUT}/inventory.json`, "utf8"));
const sitemap = supplierSitemapFiles([...profiles.map(row => ({ slug: row.slug, lastmod: row.reviewedAt })), ...entries]);
globalThis.fetch = async (url, options) => {
  const { origin, pathname } = new URL(url);
  if (origin === "https://slack.com" && pathname === "/api/chat.postMessage") {
    if (options.headers.Authorization !== "Bearer synthetic" || JSON.parse(options.body).channel !== "C123") {
      throw new Error("Unexpected Slack token or channel");
    }
    const { appendFile } = await import("node:fs/promises");
    await appendFile(`${process.env.EXPANSION_TEST_OUTPUT}/slack.log`, options.body + "\n");
    return Response.json({ ok: true });
  }
  if (origin !== "https://www.ruka.ai") throw new Error("Unexpected live request in fixture");
  if (pathname === "/robots.txt") {
    return new Response("Sitemap: https://www.ruka.ai/sitemap-proveedores.xml\n", { headers: { "Content-Type": "text/plain" } });
  }
  const name = pathname.slice(1);
  if (sitemap.has(name)) return new Response(sitemap.get(name), { headers: { "Content-Type": "application/xml" } });
  if (pathname === "/proveedores/qa-expansion") {
    const html = await readFile(`${process.env.EXPANSION_TEST_OUTPUT}${pathname}/index.html`, "utf8");
    return new Response(html, { headers: { "Content-Type": "text/html" } });
  }
  if (pathname === "/supplier-data/qa-expansion.json" && !process.env.EXPANSION_TEST_MISSING_JSON) {
    const json = await readFile(`${process.env.EXPANSION_TEST_OUTPUT}${pathname}`, "utf8");
    return new Response(json, { headers: { "Content-Type": "application/json", "X-Robots-Tag": "noindex" } });
  }
  return new Response("", { status: 404 });
};
JS
activate_fixture() {
  EXPANSION_TEST_OUTPUT="$cluster/rendered" PGUSER=test_catalog_importer \
    SLACK_TOKEN=synthetic SLACK_CHANNEL_RUKA_LANDING_FICHAS=C123 \
    NODE_OPTIONS="--import=$cluster/fixture-fetch.mjs" \
    node scripts/suppliers/catalog/process-approved-expansion.mjs "$cluster/approved.json" "$render_digest"
}
if EXPANSION_TEST_MISSING_JSON=1 activate_fixture > "$cluster/web-failed.log" 2>&1; then exit 1; fi
psql -XAt -v ON_ERROR_STOP=1 -c "SELECT NOT EXISTS (SELECT FROM directory.expansion_publications)" | rg '^t$'
activate_fixture | rg '"activated":1'
activate_fixture | rg '"activated":0'
test "$(wc -l < "$cluster/rendered/slack.log")" -eq 2
rg -q 'error en verificación pública y activación' "$cluster/rendered/slack.log"
rg -q '1 fichas activadas tras verificar HTML, JSON y sitemap' "$cluster/rendered/slack.log"
PGUSER=test_catalog_reader psql -XAt -v ON_ERROR_STOP=1 -c "SELECT (SELECT count(*) FROM directory.searchable_suppliers) = 1001 AND EXISTS (SELECT FROM directory.public_suppliers WHERE slug = 'qa-expansion')" | rg '^t$'
psql -Xq -v ON_ERROR_STOP=1 -c "UPDATE directory.expansion_publications SET published_at = (date_trunc('week', now() AT TIME ZONE 'America/Santiago') - interval '3 days') AT TIME ZONE 'America/Santiago'"
EXPANSION_TEST_OUTPUT="$cluster/rendered" PGUSER=test_catalog_importer \
  SLACK_TOKEN=synthetic SLACK_CHANNEL_RUKA_LANDING_FICHAS=C123 \
  NODE_OPTIONS="--import=$cluster/fixture-fetch.mjs" \
  node scripts/suppliers/catalog/process-approved-expansion.mjs --weekly-summary
rg -q '1 altas activas publicadas la semana anterior y 0 lotes en staging' "$cluster/rendered/slack.log"
PGUSER=test_catalog_importer node scripts/suppliers/catalog/withdraw-expansion.mjs "$cluster/approved.json" "$render_digest"
PGUSER=test_catalog_importer node scripts/suppliers/catalog/withdraw-expansion.mjs "$cluster/approved.json" "$render_digest"
PGUSER=test_catalog_reader psql -XAt -v ON_ERROR_STOP=1 -c "SELECT (SELECT count(*) FROM directory.searchable_suppliers) = 1000 AND NOT EXISTS (SELECT FROM directory.public_suppliers WHERE slug = 'qa-expansion')" | rg '^t$'
psql -XAt -v ON_ERROR_STOP=1 -c "SELECT EXISTS (SELECT FROM directory.sources_audit WHERE release_id = 'qa-synthetic') AND EXISTS (SELECT FROM directory.expansion_publications WHERE batch_id = 'qa-synthetic' AND NOT active)" | rg '^t$'
