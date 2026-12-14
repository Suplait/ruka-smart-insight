const origin = "https://www.ruka.ai";
const namespace = "http://www.sitemaps.org/schemas/sitemap/0.9";
const declaration = '<?xml version="1.0" encoding="UTF-8"?>\n';

export function supplierSitemapFiles(entries, size = 2000) {
  if (!Number.isInteger(size) || size < 1 || size > 5000) throw new Error("Supplier sitemap size must be between 1 and 5000");
  if (!Array.isArray(entries) || !entries.length) throw new Error("Published supplier sitemap must contain entries");
  const seen = new Set();
  for (const { slug, lastmod } of entries) {
    if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug) ||
        typeof lastmod !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(lastmod) ||
        !Number.isFinite(Date.parse(lastmod)) || new Date(lastmod).toISOString().slice(0, 10) !== lastmod) {
      throw new Error("Invalid or duplicate entry in published supplier sitemap");
    }
    seen.add(slug);
  }
  const files = new Map();
  for (let start = 0; start < entries.length; start += size) {
    const filename = `sitemap-proveedores-${files.size + 1}.xml`;
    const urls = entries.slice(start, start + size).map(({ slug, lastmod }) =>
      `<url><loc>${origin}/proveedores/${slug}</loc><lastmod>${lastmod}</lastmod></url>`).join("");
    const content = `${declaration}<urlset xmlns="${namespace}">${urls}</urlset>`;
    if (Buffer.byteLength(content) >= 50 * 1024 * 1024) throw new Error("Supplier sitemap exceeds maximum XML size");
    files.set(filename, content);
  }
  const index = [...files.keys()].map(file => `<sitemap><loc>${origin}/${file}</loc></sitemap>`).join("");
  files.set("sitemap-proveedores.xml", `${declaration}<sitemapindex xmlns="${namespace}">${index}</sitemapindex>`);
  return files;
}
