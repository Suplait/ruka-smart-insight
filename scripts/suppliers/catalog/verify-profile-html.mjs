import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { supplierDigest } from "../validate-directory.mjs";

// One parser for every page: opening a window per profile was most of the time of the catalog build.
const parser = new (new JSDOM("").window.DOMParser)();

export function verifyProfileHtml(html, expected) {
  const rut = expected.rut.replace(/\B(?=(\d{3})+-)/g, ".");
  const doc = parser.parseFromString(html, "text/html");
  const canonical = `https://www.ruka.ai/proveedores/${expected.slug}`;
  assert.equal(doc.querySelector('link[rel="canonical"]')?.href, canonical);
  assert.equal(doc.querySelector("main h1")?.textContent, expected.projection.name);
  assert.ok(doc.querySelector("main")?.textContent.includes(rut));
  assert.ok(doc.title.trim());
  assert.ok(doc.querySelector("meta[name='description']")?.content);
  assert.ok(![...doc.querySelectorAll("meta[name='robots'], meta[name='googlebot']")].some(meta => /noindex/i.test(meta.content)));
  assert.equal(supplierDigest(JSON.parse(doc.getElementById("supplier-profile-data").textContent)), expected.profile_sha256);
  const entities = [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(
    node => JSON.parse(node.textContent)["@graph"] ?? [],
  );
  assert.ok(entities.some(entity => entity["@id"] === `${canonical}#supplier` && entity.taxID === rut));
}
