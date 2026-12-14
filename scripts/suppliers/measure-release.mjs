import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [mode] = process.argv.slice(2);
const address = process.env.DIRECTORY_QA_ORIGIN;
const token = process.env.DIRECTORY_QA_TOKEN;
assert.ok(mode === "search" || mode === "html", "Choose search or html");
assert.ok(address, "Set DIRECTORY_QA_ORIGIN");
const origin = new URL(address);
assert.ok(origin.protocol === "https:" || origin.origin === "http://127.0.0.1:4173",
  "Use HTTPS or the local rehearsal server");
assert.ok(!origin.username && !origin.password);
if (token) assert.equal(origin.protocol, "https:", "Credentials require HTTPS");

const request = (path) => fetch(new URL(path, origin), {
  headers: mode === "search" && token ? { Authorization: `Bearer ${token}` } : {},
  redirect: "error",
  signal: AbortSignal.timeout(6000),
});

async function measure(name, values, concurrency, check) {
  const pending = [...values];
  const samples = [];
  const statuses = {};
  const cache = {};
  let failures = 0;
  const began = performance.now();
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (pending.length) {
      const path = pending.shift();
      const start = performance.now();
      try {
        const response = await request(path);
        statuses[response.status] = (statuses[response.status] ?? 0) + 1;
        const cacheStatus = response.headers.get("x-vercel-cache") ?? "unreported";
        cache[cacheStatus] = (cache[cacheStatus] ?? 0) + 1;
        const body = await response.text();
        assert.equal(response.status, 200);
        check(body, path);
        samples.push(performance.now() - start);
      } catch {
        failures++;
      }
    }
  }));
  samples.sort((a, b) => a - b);
  const percentile = (fraction) => samples.length
    ? +samples[Math.ceil(samples.length * fraction) - 1].toFixed(1)
    : null;
  console.log(JSON.stringify({
    name, concurrency, requests: values.length, statuses, cache, failures,
    p50Ms: percentile(0.50), p95Ms: percentile(0.95), totalMs: Math.round(performance.now() - began),
  }));
  if (failures) process.exitCode = 1;
}

if (mode === "search") {
  const queries = ["81.094.100-6", "colun", "Good Food", "viña", "a", "agro", "spa", "santiago"];
  const paths = Array.from({ length: 64 }, (_, i) => {
    const q = queries[i % queries.length];
    const page = String(1 + (Math.floor(i / queries.length) % 2));
    return "/api/suppliers/search?" + new URLSearchParams({ q, page, limit: "25" });
  });
  const validate = (body, path) => {
    const data = JSON.parse(body);
    assert.ok(Array.isArray(data.entries) && data.entries.length <= 25);
    assert.ok(Number.isInteger(data.total) && data.total >= data.entries.length);
    assert.equal(data.limit, 25);
    const { searchParams } = new URL(path, origin);
    if (searchParams.get("q") === "81.094.100-6") {
      assert.equal(data.total, 1);
      assert.equal(data.entries[0].slug, "colun");
    }
  };
  for (const concurrency of [1, 4, 8, 16]) {
    await Promise.all(paths.slice(0, concurrency).map(async (path) => {
      const response = await request(path);
      assert.equal(response.status, 200);
      validate(await response.text(), path);
    }));
    await measure("search-warm-connections", paths, concurrency, validate);
  }
} else {
  const profiles = JSON.parse(await readFile("config/supplier-profiles.json", "utf8"));
  const paths = profiles.slice(0, 64).map(({ slug }) => "/proveedores/" + slug);
  const validate = (body, path) => {
    assert.ok(body.includes(`href="https://www.ruka.ai${path}"`));
    assert.ok(body.includes('id="supplier-profile-data"'));
    assert.ok(body.includes("application/ld+json"));
  };
  await measure("distinct-profiles", paths, 8, validate);
  await measure("repeated-profiles", Array.from({ length: 64 }, (_, i) => paths[i % 4]), 8, validate);
}
