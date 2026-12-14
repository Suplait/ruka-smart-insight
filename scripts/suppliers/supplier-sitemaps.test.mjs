import assert from "node:assert/strict";
import { test } from "node:test";
import { supplierSitemapFiles } from "./supplier-sitemaps.mjs";

test("splits 30,001 published URLs and preserves lastmod", () => {
  const rows = Array.from({ length: 30001 }, (_, index) => ({ slug: `qa-${index}`, lastmod: "2026-09-17" }));
  const sitemaps = supplierSitemapFiles(rows, 5000);
  assert.equal(sitemaps.size, 8);
  assert.equal([...sitemaps.get("sitemap-proveedores-1.xml").matchAll(/<url>/g)].length, 5000);
  assert.match(sitemaps.get("sitemap-proveedores-7.xml"), /\/proveedores\/qa-30000<\/loc><lastmod>2026-09-17<\/lastmod>/);
  assert.equal([...sitemaps.get("sitemap-proveedores.xml").matchAll(/<sitemap>/g)].length, 7);
});

test("rejects duplicates, malformed calendar dates and excess chunks", () => {
  const row = { slug: "colun", lastmod: "2026-09-17" };
  assert.throws(() => supplierSitemapFiles([row, row]), /duplicate/);
  assert.throws(() => supplierSitemapFiles([{ ...row, lastmod: "2026-02-30" }]), /Invalid/);
  assert.throws(() => supplierSitemapFiles([row], 5001), /size/);
});
