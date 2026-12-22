import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { access, appendFile, cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { availableParallelism, tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { prepareExpansion } from "./expansion.mjs";
import { supplierSitemapFiles } from "../supplier-sitemaps.mjs";

const [, , privatePlan] = process.argv;
if (!privatePlan) throw new Error("Pass the private plan for all active and proposed expansion batches");
const plan = JSON.parse(await readFile(privatePlan, "utf8"));
assert.ok(Array.isArray(plan) && plan.length);
const fromPlan = file => path.resolve(path.dirname(privatePlan), file);
const baseline = JSON.parse(await readFile("config/supplier-profiles.json", "utf8"));
const sitemaps = baseline.map(({ slug, reviewedAt }) => ({ slug, lastmod: reviewedAt }));
const slugs = new Set(baseline.map(profile => profile.slug));
const ruts = new Set(baseline.map(profile => profile.rut.replaceAll(".", "")));
const batches = new Set();
const queue = [];
for (const { file, sha256 } of plan) {
  const batch = prepareExpansion(await readFile(fromPlan(file)), sha256);
  assert.ok(!batches.has(batch.id), "Duplicate expansion batch");
  batches.add(batch.id);
  queue.push({ file: fromPlan(file), sha256, output: String(queue.length), size: batch.records.length });
  for (const { rut, slug, lastmod } of batch.records) {
    assert.ok(!slugs.has(slug) && !ruts.has(rut), `Duplicate published identity: ${slug}`);
    slugs.add(slug);
    ruts.add(rut);
    sitemaps.push({ slug, lastmod });
  }
}
const template = await readFile(".supplier-poc/template.html", "utf8");
const assets = [...template.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)];
assert.ok(assets.some(match => match[1].endsWith(".js")), "Missing Vite client bundle");
for (const [, asset] of assets) await access(path.join("dist", asset));
for (const { slug } of sitemaps.slice(baseline.length)) {
  for (const relative of [`proveedores/${slug}/index.html`, `supplier-data/${slug}.json`]) {
    await assert.rejects(access(path.join("dist", relative)), { code: "ENOENT" });
  }
}

const temporary = await mkdtemp(path.join(tmpdir(), "supplier-release-"));
const run = promisify(execFile);
const stop = new AbortController();
// One process per core, the largest batches first so that no core is left with a long one at the end.
queue.sort((a, b) => b.size - a.size);
async function renderBatches() {
  for (let batch = queue.shift(); batch; batch = queue.shift()) {
    const output = path.join(temporary, batch.output);
    const { stdout } = await run(process.execPath,
      ["scripts/suppliers/catalog/render-expansion.mjs", batch.file, batch.sha256, output], { signal: stop.signal });
    process.stdout.write(stdout);
    await cp(path.join(output, "proveedores"), "dist/proveedores", { recursive: true, errorOnExist: true, force: false });
    await cp(path.join(output, "supplier-data"), "dist/supplier-data", { recursive: true, errorOnExist: true, force: false });
  }
}
try {
  const workers = Array.from({ length: Math.min(queue.length, availableParallelism()) }, renderBatches);
  try {
    await Promise.all(workers);
  } catch (error) {
    // Stop the other batches before the temporary directory goes away.
    queue.length = 0;
    stop.abort();
    await Promise.allSettled(workers);
    throw error;
  }
  for (const [file, content] of supplierSitemapFiles(sitemaps)) await writeFile(path.join("dist", file), content);
  const robots = await readFile("dist/robots.txt", "utf8");
  const family = "Sitemap: https://www.ruka.ai/sitemap-proveedores.xml";
  if (!robots.split(/\r?\n/).includes(family)) await appendFile("dist/robots.txt", `\n${family}\n`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
console.log(JSON.stringify({ batches: batches.size, suppliers: sitemaps.length }));
