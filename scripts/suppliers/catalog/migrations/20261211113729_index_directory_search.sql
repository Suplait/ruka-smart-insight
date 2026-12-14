BEGIN;
DO $$ BEGIN
  IF current_database() <> 'supplier_directory' THEN
    RAISE EXCEPTION 'Use the dedicated supplier_directory database';
  END IF;
END $$;

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE FUNCTION directory.search_key(value text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN regexp_replace(lower(normalize(value, NFD)) COLLATE "C", '[^a-z0-9]', '', 'g');

CREATE FUNCTION directory.search_document(name text, legal_name text, aliases text[]) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN directory.search_key(name) || '|' || directory.search_key(legal_name) || '|' ||
  array_to_string(ARRAY(SELECT directory.search_key(alias) FROM unnest(aliases) AS alias), '|');

ALTER TABLE directory.suppliers
  ADD CONSTRAINT suppliers_search_route_reserved CHECK (slug <> 'search'),
  ADD COLUMN search_text text GENERATED ALWAYS AS (directory.search_document(name, legal_name, aliases)) STORED,
  ADD COLUMN search_rut text GENERATED ALWAYS AS (replace(rut, '-', '')) STORED;

CREATE INDEX suppliers_search_text_trgm ON directory.suppliers USING gin (search_text gin_trgm_ops);
CREATE INDEX suppliers_search_rut_prefix ON directory.suppliers (search_rut text_pattern_ops);
CREATE INDEX suppliers_category_region ON directory.suppliers (category, region);
CREATE INDEX suppliers_region ON directory.suppliers (region);

CREATE VIEW directory.searchable_suppliers AS
SELECT rut, slug, legal_name, name, category, region, commune, search_text, search_rut
FROM directory.suppliers;
GRANT SELECT ON directory.searchable_suppliers TO directory_reader;
ANALYZE directory.suppliers;
COMMIT;
