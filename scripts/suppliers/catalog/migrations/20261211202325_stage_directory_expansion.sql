BEGIN;
DO $$ BEGIN
  IF current_database() <> 'supplier_directory' THEN
    RAISE EXCEPTION 'Use the dedicated supplier_directory database';
  END IF;
END $$;

CREATE TABLE directory.expansion_batches (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  release_sha256 text NOT NULL UNIQUE CHECK (release_sha256 ~ '^[0-9a-f]{64}$'),
  source_sha256 text NOT NULL CHECK (source_sha256 ~ '^[0-9a-f]{64}$'),
  candidate_count integer NOT NULL CHECK (candidate_count BETWEEN 1 AND 5000)
);
CREATE TABLE directory.expansion_candidates (
  batch_id text NOT NULL REFERENCES directory.expansion_batches(id),
  rut text NOT NULL CHECK (rut ~ '^[1-9][0-9]{6,8}-[0-9K]$'),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND slug <> 'search'),
  projection jsonb NOT NULL CHECK (
    jsonb_typeof(projection) = 'object'
    AND projection - ARRAY['rut', 'slug', 'legal_name', 'name', 'aliases', 'activities',
                          'commune', 'region', 'website', 'category', 'reviewed_at'] = '{}'::jsonb
    AND projection->>'rut' IS NOT DISTINCT FROM rut
    AND projection->>'slug' IS NOT DISTINCT FROM slug
  ),
  profile_sha256 text NOT NULL CHECK (profile_sha256 ~ '^[0-9a-f]{64}$'),
  lastmod date NOT NULL,
  PRIMARY KEY (batch_id, rut),
  UNIQUE (batch_id, slug)
);
GRANT SELECT, INSERT ON directory.expansion_batches, directory.expansion_candidates TO directory_importer;
COMMIT;
