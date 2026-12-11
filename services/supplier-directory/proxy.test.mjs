import assert from "node:assert/strict";
import { test } from "node:test";
import handler from "../../api/suppliers/search.js";

test("proxy forwards only supported filters with its server-side credential", async (context) => {
  const prior = { origin: process.env.SUPPLIER_API_ORIGIN, token: process.env.SUPPLIER_API_TOKEN };
  process.env.SUPPLIER_API_ORIGIN = "https://example.test";
  process.env.SUPPLIER_API_TOKEN = "test-secret";
  context.after(() => {
    for (const [key, value] of Object.entries({ SUPPLIER_API_ORIGIN: prior.origin, SUPPLIER_API_TOKEN: prior.token })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  context.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.href, "https://example.test/api/suppliers/search?q=colun&page=2");
    assert.equal(options.headers.Authorization, "Bearer test-secret");
    assert.equal(options.redirect, "error");
    return { status: 200, json: async () => ({ entries: [], page: 1, total: 0, limit: 25 }) };
  });
  const response = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(value) { this.statusCode = value; return this; },
    json(value) { this.body = value; },
  };
  await handler({ method: "GET", url: "/api/suppliers/search?q=colun&page=2&destination=elsewhere" }, response);
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.total, 0);
  assert.equal(response.headers["Cache-Control"], "no-store");
});
