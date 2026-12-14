BEGIN;
DO $$ BEGIN
  IF current_database() <> 'supplier_directory' THEN
    RAISE EXCEPTION 'Use the dedicated supplier_directory database';
  END IF;
END $$;
CREATE SCHEMA directory;
REVOKE ALL ON SCHEMA directory FROM PUBLIC;
CREATE ROLE directory_reader NOLOGIN;
CREATE ROLE directory_importer NOLOGIN;
REVOKE CONNECT, TEMPORARY ON DATABASE supplier_directory FROM PUBLIC;
GRANT CONNECT ON DATABASE supplier_directory TO directory_reader, directory_importer;
GRANT TEMPORARY ON DATABASE supplier_directory TO directory_importer;

CREATE TABLE directory.supplier_categories (name text PRIMARY KEY CHECK (btrim(name) <> ''));
CREATE TABLE directory.suppliers (
  rut text PRIMARY KEY CHECK (rut ~ '^[1-9][0-9]{6,8}-[0-9K]$'),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  legal_name text NOT NULL CHECK (btrim(legal_name) <> ''),
  name text NOT NULL CHECK (btrim(name) <> ''),
  aliases text[] NOT NULL,
  activities jsonb NOT NULL CHECK (jsonb_typeof(activities) = 'array'),
  commune text,
  region text,
  website text CHECK (website LIKE 'https://%'),
  category text NOT NULL REFERENCES directory.supplier_categories(name),
  reviewed_at date NOT NULL
);
CREATE TABLE directory.sources_audit (
  rut text PRIMARY KEY REFERENCES directory.suppliers(rut),
  release_id text NOT NULL,
  dataset_sha256 text NOT NULL CHECK (dataset_sha256 ~ '^[0-9a-f]{64}$'),
  profile_sha256 text NOT NULL CHECK (profile_sha256 ~ '^[0-9a-f]{64}$')
);

CREATE VIEW directory.public_suppliers AS
SELECT rut, slug, legal_name, name, aliases, activities, commune, region, website, category, reviewed_at
FROM directory.suppliers;
GRANT USAGE ON SCHEMA directory TO directory_reader, directory_importer;
GRANT SELECT ON directory.public_suppliers TO directory_reader;
GRANT SELECT, INSERT ON directory.suppliers, directory.supplier_categories, directory.sources_audit TO directory_importer;
COMMIT;
