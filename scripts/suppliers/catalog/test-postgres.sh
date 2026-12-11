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
if PGUSER=test_catalog_reader psql -Xq -v ON_ERROR_STOP=1 -c 'SELECT * FROM directory.sources_audit LIMIT 1'; then exit 1; fi
if PGUSER=test_catalog_reader psql -Xq -v ON_ERROR_STOP=1 -c "INSERT INTO directory.supplier_categories VALUES ('forbidden')"; then exit 1; fi
if PGUSER=test_catalog_importer psql -Xq -v ON_ERROR_STOP=1 -c 'DELETE FROM directory.suppliers'; then exit 1; fi
psql -Xq -v ON_ERROR_STOP=1 -c "UPDATE directory.suppliers SET name = 'Drift' WHERE slug = 'colun'"
if PGUSER=test_catalog_importer node scripts/suppliers/catalog/import.mjs > "$cluster/drift.log" 2>&1; then exit 1; fi
rg -q 'Catalog differs from the reviewed baseline' "$cluster/drift.log"
psql -XAt -v ON_ERROR_STOP=1 -c "SELECT count(*) = 1000 AND count(DISTINCT rut) = 1000 AND count(DISTINCT slug) = 1000 FROM directory.suppliers" | rg '^t$'
