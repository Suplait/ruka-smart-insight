SELECT pg_advisory_xact_lock(621430880082115);
DO $$
DECLARE
  batch jsonb := (SELECT payload FROM expansion_input);
BEGIN
  IF EXISTS (SELECT FROM directory.expansion_batches WHERE id = batch->>'id') THEN
    IF NOT EXISTS (
      SELECT FROM directory.expansion_batches
      WHERE id = batch->>'id' AND release_sha256 = batch->>'releaseSha256'
        AND source_sha256 = batch->>'sourceSha256'
        AND candidate_count = (SELECT count(*) FROM expansion_rows)
    ) OR EXISTS (
      SELECT FROM expansion_rows staged
      FULL JOIN (SELECT * FROM directory.expansion_candidates WHERE batch_id = batch->>'id') existing USING (rut)
      WHERE staged.rut IS NULL OR existing.rut IS NULL
        OR (staged.slug, staged.projection, staged.profile_sha256, staged.lastmod)
           IS DISTINCT FROM (existing.slug, existing.projection, existing.profile_sha256, existing.lastmod)
    ) THEN
      RAISE EXCEPTION 'Previously staged expansion differs';
    END IF;
    RETURN;
  END IF;
  IF EXISTS (
    SELECT FROM expansion_rows new
    JOIN directory.suppliers published ON published.rut = new.rut OR published.slug = new.slug
  ) THEN
    RAISE EXCEPTION 'Expansion conflicts with a published supplier identity';
  END IF;
  INSERT INTO directory.expansion_batches (id, release_sha256, source_sha256, candidate_count)
    SELECT batch->>'id', batch->>'releaseSha256', batch->>'sourceSha256', count(*) FROM expansion_rows;
  INSERT INTO directory.expansion_candidates (batch_id, rut, slug, projection, profile_sha256, lastmod)
    SELECT batch->>'id', rut, slug, projection, profile_sha256, lastmod FROM expansion_rows;
END $$;
