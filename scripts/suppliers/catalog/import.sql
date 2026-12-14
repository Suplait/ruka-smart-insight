SELECT pg_advisory_xact_lock(621430880082115);
DO $$
BEGIN
  IF (SELECT count(*) FROM staged_suppliers) <> 1000 THEN
    RAISE EXCEPTION 'Expected the full 1,000-profile release';
  END IF;
  IF EXISTS (SELECT FROM directory.suppliers) THEN
    IF EXISTS (
      SELECT FROM staged_suppliers s
      FULL JOIN directory.suppliers p USING (rut)
      LEFT JOIN directory.sources_audit a ON a.rut = p.rut
      WHERE s.rut IS NULL OR p.rut IS NULL OR a.rut IS NULL
        OR (s.slug, s.legal_name, s.name, s.aliases, s.activities, s.commune,
            s.region, s.website, s.category, s.reviewed_at,
            s.release_id, s.dataset_sha256, s.profile_sha256)
        IS DISTINCT FROM
           (p.slug, p.legal_name, p.name, p.aliases, p.activities, p.commune,
            p.region, p.website, p.category, p.reviewed_at,
            a.release_id, a.dataset_sha256, a.profile_sha256)
    ) THEN
      RAISE EXCEPTION 'Catalog differs from the reviewed baseline';
    END IF;
  ELSE
    INSERT INTO directory.supplier_categories (name)
      SELECT DISTINCT category FROM staged_suppliers ON CONFLICT DO NOTHING;
    INSERT INTO directory.suppliers
      (rut, slug, legal_name, name, aliases, activities, commune, region, website, category, reviewed_at)
      SELECT rut, slug, legal_name, name, aliases, activities, commune, region, website, category, reviewed_at
      FROM staged_suppliers;
    INSERT INTO directory.sources_audit (rut, release_id, dataset_sha256, profile_sha256)
      SELECT rut, release_id, dataset_sha256, profile_sha256 FROM staged_suppliers;
  END IF;
END $$;
