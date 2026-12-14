BEGIN;
DO $$ BEGIN
  IF current_database() <> 'supplier_directory' THEN
    RAISE EXCEPTION 'Use the dedicated supplier_directory database';
  END IF;
END $$;
CREATE TABLE directory.expansion_publications (
  batch_id text PRIMARY KEY REFERENCES directory.expansion_batches(id),
  active boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
GRANT SELECT, INSERT ON directory.expansion_publications TO directory_importer;
GRANT UPDATE (active) ON directory.expansion_publications TO directory_importer;

CREATE VIEW directory.hidden_expansion_suppliers AS
SELECT c.rut FROM directory.expansion_candidates c
JOIN directory.expansion_publications p USING (batch_id)
WHERE NOT p.active;
CREATE OR REPLACE VIEW directory.public_suppliers AS
SELECT rut, slug, legal_name, name, aliases, activities, commune, region, website, category, reviewed_at
FROM directory.suppliers s
WHERE NOT EXISTS (SELECT FROM directory.hidden_expansion_suppliers h WHERE h.rut = s.rut);
CREATE OR REPLACE VIEW directory.searchable_suppliers AS
SELECT rut, slug, legal_name, name, category, region, commune, search_text, search_rut
FROM directory.suppliers s
WHERE NOT EXISTS (SELECT FROM directory.hidden_expansion_suppliers h WHERE h.rut = s.rut);
GRANT SELECT ON directory.public_suppliers TO directory_importer;
COMMIT;
