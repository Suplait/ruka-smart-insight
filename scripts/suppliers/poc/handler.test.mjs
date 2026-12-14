import assert from "node:assert/strict";
import { test } from "node:test";
import { createHandler } from "../../../api/supplier-poc.js";

const request = async (handler, { method = "GET", query = { slug: "one" } } = {}) => {
  const headers = {};
  const response = { setHeader: (key, value) => { headers[key] = value; }, end: (body) => { response.body = body; } };
  await handler({ method, query }, response);
  return { status: response.statusCode, headers, body: response.body };
};

test("preview response policy never caches errors or SPA JSON", async () => {
  let enabled = false;
  let available = true;
  const handler = createHandler({
    enabled: () => enabled,
    load: async () => async () => available
      ? { status: 200, html: "<h1>Ficha</h1>", profile: { slug: "one" }, cdn: "public, s-maxage=30, stale-while-revalidate=90" }
      : { status: 503, html: "<h1>Intenta de nuevo</h1>" },
  });
  assert.equal((await request(handler)).status, 404);
  enabled = true;
  const html = await request(handler);
  assert.equal(html.status, 200);
  assert.equal(html.headers["X-Robots-Tag"], "noindex, nofollow");
  assert.match(html.headers["Vercel-CDN-Cache-Control"], /stale-while-revalidate=90/);
  assert.equal((await request(handler, { method: "HEAD" })).body, undefined);
  const json = await request(handler, { query: { slug: "one", format: "json" } });
  assert.deepEqual(JSON.parse(json.body), { slug: "one" });
  assert.equal(json.headers["Vercel-CDN-Cache-Control"], undefined);
  available = false;
  const error = await request(handler);
  assert.equal(error.status, 503);
  assert.equal(error.headers["Retry-After"], "30");
  assert.equal(error.headers["Cache-Control"], "private, no-store");
  assert.equal(error.headers["Vercel-CDN-Cache-Control"], undefined);
});
