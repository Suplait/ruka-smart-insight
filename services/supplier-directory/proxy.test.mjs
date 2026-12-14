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

test("proxy only permits HTTP to loopback in local development and tests", async (context) => {
  const keys = ["NODE_ENV", "VERCEL_ENV", "SUPPLIER_API_ORIGIN", "SUPPLIER_API_TOKEN"];
  const prior = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  context.after(() => {
    for (const [key, value] of Object.entries(prior)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  process.env.SUPPLIER_API_TOKEN = "test-secret";
  const fetch = context.mock.method(globalThis, "fetch", async () => ({
    status: 200, json: async () => ({ entries: [] }),
  }));
  for (const [nodeEnv, vercelEnv, origin, expected] of [
    ["development", undefined, "http://localhost:8080", 200],
    ["development", "development", "http://127.0.0.1:8080", 200],
    ["test", undefined, "http://[::1]:8080", 200],
    ["development", undefined, "http://localhost.example:8080", 503],
    ["development", undefined, "http://user@localhost:8080", 503],
    ["production", undefined, "http://localhost:8080", 503],
    ["development", "preview", "http://localhost:8080", 503],
    ["test", "production", "http://localhost:8080", 503],
  ]) {
    process.env.NODE_ENV = nodeEnv;
    if (vercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = vercelEnv;
    process.env.SUPPLIER_API_ORIGIN = origin;
    const previousCalls = fetch.mock.callCount();
    const response = {
      setHeader() {},
      status(code) { this.statusCode = code; return this; },
      json() {},
    };
    await handler({ method: "GET", url: "/api/suppliers/search" }, response);
    assert.equal(response.statusCode, expected, `${nodeEnv} / ${vercelEnv} / ${origin}`);
    assert.equal(fetch.mock.callCount() - previousCalls, Number(expected === 200));
  }
});
