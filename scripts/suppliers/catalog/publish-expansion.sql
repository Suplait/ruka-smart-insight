DO $$
DECLARE
  batch jsonb := (SELECT payload FROM expansion_input);
  batch_id_value text := batch->>'id';
BEGIN
  IF NOT EXISTS (SELECT FROM directory.expansion_batches
                 WHERE id = batch_id_value AND release_sha256 = batch->>'releaseSha256') THEN
    RAISE EXCEPTION 'Stage the exact expansion before publication';
  END IF;

  IF jsonb_typeof(batch->'verifiedSitemapSlugs') IS DISTINCT FROM 'array'
     OR EXISTS (
       SELECT FROM directory.public_suppliers p
       WHERE NOT EXISTS (
         SELECT FROM jsonb_array_elements_text(batch->'verifiedSitemapSlugs') verified(slug)
         WHERE verified.slug = p.slug
       )
     ) THEN
    RAISE EXCEPTION 'Live sitemap does not preserve current public suppliers';
  END IF;

  IF EXISTS (SELECT FROM directory.expansion_publications WHERE batch_id = batch_id_value) THEN
    IF EXISTS (
      SELECT FROM expansion_rows expected
      LEFT JOIN directory.suppliers s USING (rut)
      LEFT JOIN directory.sources_audit a ON a.rut = s.rut
      WHERE s.rut IS NULL OR a.rut IS NULL
        OR a.release_id IS DISTINCT FROM batch_id_value
        OR a.dataset_sha256 IS DISTINCT FROM batch->>'releaseSha256'
        OR a.profile_sha256 IS DISTINCT FROM expected.profile_sha256
        OR (to_jsonb(s) - ARRAY['search_text', 'search_rut']) IS DISTINCT FROM expected.projection
    ) THEN
      RAISE EXCEPTION 'Published expansion differs from approved projection';
    END IF;
    UPDATE directory.expansion_publications SET active = true WHERE batch_id = batch_id_value AND NOT active;
    RETURN;
  END IF;
  IF EXISTS (
    SELECT FROM expansion_rows new
    JOIN directory.suppliers published ON published.rut = new.rut OR published.slug = new.slug
  ) THEN
    RAISE EXCEPTION 'Expansion conflicts with a published supplier identity';
  END IF;

  INSERT INTO directory.supplier_categories (name)
    SELECT DISTINCT projection->>'category' FROM expansion_rows ON CONFLICT DO NOTHING;
  INSERT INTO directory.suppliers
    (rut, slug, legal_name, name, aliases, activities, commune, region, website, category, reviewed_at)
    SELECT profile.rut, profile.slug, profile.legal_name, profile.name, profile.aliases, profile.activities,
           profile.commune, profile.region, profile.website, profile.category, profile.reviewed_at
    FROM expansion_rows staged
    CROSS JOIN LATERAL jsonb_to_record(staged.projection) AS profile(
      rut text, slug text, legal_name text, name text, aliases text[], activities jsonb,
      commune text, region text, website text, category text, reviewed_at date
    );
  INSERT INTO directory.sources_audit (rut, release_id, dataset_sha256, profile_sha256)
    SELECT rut, batch_id_value, batch->>'releaseSha256', profile_sha256 FROM expansion_rows;
  INSERT INTO directory.expansion_publications (batch_id) VALUES (batch_id_value);
END $$;
