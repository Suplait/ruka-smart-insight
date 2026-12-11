import assert from "node:assert/strict";
import { mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { JSDOM } from "jsdom";
import { loadArtifacts } from "../poc/artifacts.mjs";
import { supplierDigest } from "../validate-directory.mjs";
import { prepareExpansion } from "./expansion.mjs";

const [, , file, digest, destination] = process.argv;
if (!file || !digest || !destination) throw new Error("Pass bundle, approved SHA-256 and a new private output directory");
const target = path.resolve(destination);
const output = path.join(await realpath(path.dirname(target)), path.basename(target));
const relative = path.relative(await realpath(process.cwd()), output);
if (!relative.startsWith(`..${path.sep}`)) throw new Error("Keep expansion artifacts outside the checkout");
const bytes = await readFile(file);
const { id, records } = prepareExpansion(bytes, digest);
const { profiles } = JSON.parse(bytes);
const { render } = await loadArtifacts();
await mkdir(output, { mode: 0o700 });
try {
  await mkdir(path.join(output, "supplier-data"));
  for (const [index, profile] of profiles.entries()) {
    const expected = records[index];
    const html = render(profile);
    const dom = new JSDOM(html);
    try {
      const doc = dom.window.document;
      const canonical = `https://www.ruka.ai/proveedores/${expected.slug}`;
      assert.equal(doc.querySelector('link[rel="canonical"]')?.href, canonical);
      assert.equal(doc.querySelector("main h1")?.textContent, profile.name);
      assert.ok(doc.querySelector("main")?.textContent.includes(profile.rut));
      assert.ok(doc.querySelector("meta[name='description']")?.content);
      assert.equal(supplierDigest(JSON.parse(doc.getElementById("supplier-profile-data").textContent)), expected.profile_sha256);
      const entities = [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(
        node => JSON.parse(node.textContent)["@graph"] ?? [],
      );
      assert.ok(entities.some(entity => entity["@id"] === `${canonical}#supplier` && entity.taxID === profile.rut));
    } finally {
      dom.window.close();
    }
    const directory = path.join(output, "proveedores", expected.slug);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, "index.html"), html);
    await writeFile(path.join(output, "supplier-data", `${expected.slug}.json`), JSON.stringify(profile));
  }
  await writeFile(path.join(output, "inventory.json"), JSON.stringify({
    id, releaseSha256: digest, entries: records.map(({ slug, lastmod }) => ({ slug, lastmod })),
  }));
} catch (error) {
  await rm(output, { recursive: true, force: true });
  throw error;
}
console.log(JSON.stringify({ id, rendered: records.length }));
