import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { supplierDigest } from "../validate-directory.mjs";
import { verifyProfileHtml } from "./verify-profile-html.mjs";
import { prepareExpansion, writeExpansion } from "./expansion.mjs";

const [, , file, digest] = process.argv;
if (!file || !digest) throw new Error("Pass the staged package and its approved SHA-256");
const batch = prepareExpansion(await readFile(file), digest);
const origin = "https://www.ruka.ai";
const read = async (pathname, type, indexable = true) => {
  const response = await fetch(origin + pathname, { redirect: "error", signal: AbortSignal.timeout(12000) });
  assert.equal(response.status, 200, pathname);
  assert.ok(response.headers.get("content-type")?.includes(type), `Unexpected content type at ${pathname}`);
  if (indexable) assert.ok(!/noindex/i.test(response.headers.get("x-robots-tag") ?? ""), `Unindexable response at ${pathname}`);
  return response.text();
};
const visits = [...batch.records];
await Promise.all(Array.from({ length: Math.min(5, visits.length) }, async () => {
  while (visits.length) {
    const expected = visits.shift();
    const [html, profile] = await Promise.all([
      read(`/proveedores/${expected.slug}`, "text/html"),
      read(`/supplier-data/${expected.slug}.json`, "application/json", false),
    ]);
    verifyProfileHtml(html, expected);
    assert.equal(supplierDigest(JSON.parse(profile)), expected.profile_sha256);
  }
}));
function parseLocations(xml, selector, convert) {
  const dom = new JSDOM(xml, { contentType: "text/xml" });
  try { return [...dom.window.document.querySelectorAll(selector)].map(convert); }
  finally { dom.window.close(); }
}
const robots = await read("/robots.txt", "text/plain");
assert.ok(robots.split(/\r?\n/).includes(`Sitemap: ${origin}/sitemap-proveedores.xml`));
const index = await read("/sitemap-proveedores.xml", "xml");
const files = parseLocations(index, "sitemap > loc", loc => loc.textContent);
assert.ok(files.length && files.length <= 100);
const inventory = new Map();
for (const file of files) {
  const child = new URL(file);
  assert.equal(child.origin, origin);
  assert.match(child.pathname, /^\/sitemap-proveedores-[1-9][0-9]*\.xml$/);
  const xml = await read(child.pathname, "xml");
  const entries = parseLocations(xml, "url", url => [
    url.querySelector("loc")?.textContent, url.querySelector("lastmod")?.textContent,
  ]);
  assert.ok(entries.length <= 5000);
  for (const [location, lastmod] of entries) {
    assert.ok(!inventory.has(location), "Duplicate sitemap URL");
    inventory.set(location, lastmod);
  }
}
for (const { slug, lastmod } of batch.records) assert.equal(inventory.get(`${origin}/proveedores/${slug}`), lastmod);
const prefix = `${origin}/proveedores/`;
const verifiedSitemapSlugs = [...inventory.keys()].filter(url => url?.startsWith(prefix)).map(url => url.slice(prefix.length));
const activated = await writeExpansion({ ...batch, verifiedSitemapSlugs }, { publishBatch: true });
console.log(JSON.stringify({ id: batch.id, activated, alreadyPublished: batch.records.length - activated }));
