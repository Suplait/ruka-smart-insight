import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import pg from "pg";
import { createApi } from "./api.mjs";
import { createDirectoryQuery } from "./query.mjs";

test("search and detail over HTTP with the restricted PostgreSQL role", {
  skip: process.env.PG_CATALOG_SEARCH_TEST !== "1",
}, async (context) => {
  const pool = new pg.Pool({ max: 5 });
  const server = createServer(createApi({ pool: { query: createDirectoryQuery(pool) }, token: "test" }));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/api/suppliers/`;
  const headers = { Authorization: "Bearer test" };
  const get = async (route) => {
    const response = await fetch(base + route, { headers, signal: AbortSignal.timeout(3000) });
    assert.equal(response.status, 200);
    return response.json();
  };
  try {
    const colun = await get("colun");
    assert.equal(colun.rut, "81.094.100-6");
    assert.ok(colun.activities.length);
    assert.equal(colun.profile_sha256, undefined);
    assert.equal((await get("search?q=81.094.100-6")).entries[0].slug, "colun");
    assert.ok((await get("search?q=810941")).entries.some(row => row.slug === "colun"));
    assert.ok((await get("search?q=GOOD%20F%C3%93OD")).entries.some(row => row.slug === "gourmet"));
    const exact = await get("search?q=Fresh+SPA&limit=1");
    assert.ok(exact.total > 1);
    assert.equal(exact.entries[0].slug, "fresh-spa-770750814");
    assert.equal(exact.entries[0].exact_match, undefined);
    assert.equal((await get("search?q=Colun&region=" + encodeURIComponent(colun.region))).entries[0].slug, "colun");
    assert.equal((await get("search?q=Colun&category=does-not-exist")).total, 0);
    const last = await get("search?page=999&limit=25");
    assert.equal(last.total, 1000);
    assert.equal(last.page, 40);
    assert.equal(last.entries.length, 25);
    const timings = [];
    for (const query of ["colun", "810941006", "good+food", "viña", "a", "spa", "agro", "santiago"]) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const started = performance.now();
        await get("search?q=" + query);
        timings.push(performance.now() - started);
      }
    }
    timings.sort((a, b) => a - b);
    context.diagnostic(`40 warm local HTTP searches on 1,000 profiles: p95 ${timings[37].toFixed(1)} ms`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }
});
