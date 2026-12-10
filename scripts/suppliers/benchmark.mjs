import { readFile, mkdtemp, rm, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { directoryArtifacts } from "./generate-directory.mjs";

if (!process.argv[2]) throw new Error("Pass the isolated, Vite-built benchmark entry. Never use public/ or dist/ for synthetic output.");
process.env.NODE_ENV = "production";
const { renderSupplier } = await import(pathToFileURL(path.resolve(process.argv[2])));
const seed = JSON.parse(await readFile("config/supplier-profiles.json", "utf8"));
function rutFor(number) { let sum = 0, factor = 2; for (const digit of String(number).split("").reverse()) { sum += Number(digit) * factor; factor = factor === 7 ? 2 : factor + 1; } const dv = 11 - sum % 11; return `${number}-${dv === 11 ? "0" : dv === 10 ? "K" : dv}`; }

const count = Number(process.argv[3]);
if (![1000, 10000, 30000].includes(count)) throw new Error("Pass a benchmark size: 1000, 10000 or 30000");
const output = await mkdtemp(path.join(tmpdir(), "ruka-supplier-benchmark-"));
try {
  const started = performance.now();
  const records = Array.from({ length: count }, (_, i) => ({ ...seed[i % seed.length], slug: `qa-synthetic-${i}`, name: `Synthetic business ${i}`, legalName: `Synthetic business ${i} SpA`, rut: rutFor(70000000 + i) }));
  const t0 = performance.now();
  const artifacts = directoryArtifacts(records);
  const compactText = JSON.stringify(artifacts.shards.flatMap(shard => shard.entries));
  const indexMs = performance.now() - t0;
  const searchTimes = [];
  const searchable = artifacts.shards.flatMap(shard => shard.entries).map(row => `${row.name} ${row.legalName} ${row.rut}`.toLowerCase().replace(/[^a-z0-9]/g, ""));
  for (let i = 0; i < 100; i++) { const start = performance.now(); searchable.filter(row => row.includes(String(70000000 + i))); searchTimes.push(performance.now() - start); }
  let htmlBytes = 0;
  const hash = createHash("sha256");
  let outputBytes = 0;
  let files = 0;
  const write = async (name, content) => {
    await writeFile(path.join(output, name), content, { flag: "wx" });
    outputBytes += Buffer.byteLength(content);
    files++;
  };
  for (const item of [...artifacts.shards, ...artifacts.pages, ...artifacts.profiles]) {
    await write(item.file, JSON.stringify(item.entries ?? item.content));
  }
  await write("manifest.json", JSON.stringify(artifacts.manifest));
  const renderStarted = performance.now();
  for (const profile of records) {
    const html = renderSupplier(profile);
    htmlBytes += Buffer.byteLength(html);
    hash.update(html);
    await write(`${profile.slug}.html`, html);
  }
  console.log(JSON.stringify({
    synthetic: true, count, indexMs: Math.round(indexMs),
    shards: artifacts.shards.length, compactBytes: Buffer.byteLength(compactText),
    compactGzipBytes: gzipSync(compactText).length,
    searchP95Ms: +searchTimes.sort((a, b) => a - b)[94].toFixed(3),
    renderAndWriteMs: Math.round(performance.now() - renderStarted),
    totalMs: Math.round(performance.now() - started),
    files, htmlBytes, outputBytes, outputDigest: hash.digest("hex"),
    peakRssKiB: process.resourceUsage().maxRSS,
  }));
} finally {
  await rm(output, { recursive: true });
}
