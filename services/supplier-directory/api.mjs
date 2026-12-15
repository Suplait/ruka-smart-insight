import { createHash, timingSafeEqual } from "node:crypto";

const searchSql = `
WITH matches AS MATERIALIZED (
  SELECT slug, name, legal_name AS "legalName",
         regexp_replace(rut, '([0-9]{1,3})([0-9]{3})([0-9]{3})-', '\\1.\\2.\\3-') AS rut,
         category, region, commune,
         ($1 <> '' AND (search_rut = $1 OR strpos('|' || search_text || '|', '|' || $1 || '|') > 0)) AS exact_match
  FROM directory.searchable_suppliers
  WHERE ($1 = '' OR search_text LIKE '%' || $1 || '%' OR search_rut LIKE $1 || '%')
    AND ($2 = '' OR category = $2) AND ($3 = '' OR region = $3)
), pagination AS (
  SELECT count(*)::int AS total, least($4::int, greatest(1, ceil(count(*)::numeric / $5::int)::int)) AS page
  FROM matches
)
SELECT pagination.*, coalesce((
  SELECT jsonb_agg(to_jsonb(result) - 'exact_match'
                   ORDER BY result.exact_match DESC, lower(result.name), result.slug)
  FROM (SELECT * FROM matches ORDER BY exact_match DESC, lower(name), slug
        LIMIT $5 OFFSET (SELECT (page - 1) * $5 FROM pagination)) AS result
), '[]'::jsonb) AS entries FROM pagination`;

const detailSql = `
SELECT slug, name, legal_name AS "legalName",
       regexp_replace(rut, '([0-9]{1,3})([0-9]{3})([0-9]{3})-', '\\1.\\2.\\3-') AS rut,
       aliases, category, region, commune, website, activities, reviewed_at::text AS "reviewedAt"
FROM directory.public_suppliers WHERE slug = $1`;

const hash = (value) => createHash("sha256").update(value).digest();

function integer(value, fallback, max) {
  if (value === null) return fallback;
  if (!/^[1-9][0-9]*$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= max ? number : null;
}

export function createApi({ pool, token }) {
  if (!token) throw new Error("SUPPLIER_API_TOKEN is required");
  const credential = hash(`Bearer ${token}`);
  return async (request, response) => {
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Robots-Tag", "noindex");
    const send = (status, data) => {
      response.statusCode = status;
      response.end(JSON.stringify(data));
    };
    let url;
    try {
      url = new URL(request.url, "http://localhost");
    } catch {
      return send(400, { error: "invalid_url" });
    }
    const { pathname, searchParams } = url;
    if (pathname === "/healthz") return send(200, { status: "ok" });
    if (!timingSafeEqual(hash(request.headers.authorization ?? ""), credential)) return send(401, { error: "unauthorized" });
    if (request.method !== "GET") {
      response.setHeader("Allow", "GET");
      return send(405, { error: "method_not_allowed" });
    }

    try {
      if (pathname === "/api/suppliers/search") {
        const q = searchParams.get("q") ?? "";
        const category = searchParams.get("category") ?? "";
        const region = searchParams.get("region") ?? "";
        const page = integer(searchParams.get("page"), 1, 100_000);
        const limit = integer(searchParams.get("limit"), 25, 25);
        if (!page || !limit || [q, category, region].some(value => value.length > 120 || value.includes("\u0000"))) {
          return send(400, { error: "invalid_search" });
        }
        const key = q.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
        const { rows: [result] } = await pool.query(searchSql, [key, category, region, page, limit]);
        return send(200, { ...result, limit });
      }
      const match = /^\/api\/suppliers\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pathname);
      if (!match || match[1].length > 160) return send(404, { error: "not_found" });
      const { rows: [supplier] } = await pool.query(detailSql, [match[1]]);
      return supplier ? send(200, supplier) : send(404, { error: "not_found" });
    } catch {
      response.setHeader("Retry-After", "5");
      return send(503, { error: "directory_unavailable" });
    }
  };
}
