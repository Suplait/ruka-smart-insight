import assert from "node:assert/strict";
import { test } from "node:test";
import { createApi } from "./api.mjs";

async function request(api, url, { token = "test", method = "GET" } = {}) {
  const headers = {};
  const response = { setHeader: (key, value) => { headers[key] = value; }, end: (body) => { response.body = body; } };
  await api({ url, method, headers: { authorization: `Bearer ${token}` } }, response);
  return { status: response.statusCode, data: JSON.parse(response.body), headers };
}

test("authenticates requests and passes normalized, bounded parameters separately from SQL", async () => {
  let bound;
  const api = createApi({ token: "test", pool: {
    query: async (_sql, parameters) => {
      bound = parameters;
      return { rows: [{ entries: [], total: 0, page: 1 }] };
    },
  } });
  assert.equal((await request(api, "http://[")).status, 400);
  assert.equal((await request(api, "/api/suppliers/search", { token: "wrong" })).status, 401);
  assert.equal((await request(api, "/api/suppliers/search", { method: "POST" })).status, 405);
  for (const params of ["limit=26", "page=-1", "q=" + "x".repeat(121)]) {
    assert.equal((await request(api, "/api/suppliers/search?" + params)).status, 400);
  }
  assert.equal(bound, undefined);
  const result = await request(api, "/api/suppliers/search?q=Vi%C3%B1a&category=%27&page=2&limit=3");
  assert.deepEqual(bound, ["vina", "'", "", 2, 3]);
  assert.deepEqual(result.data, { entries: [], total: 0, page: 1, limit: 3 });
});

test("unknown profiles and unavailable databases produce different statuses", async () => {
  const path = "/api/suppliers/colun";
  const empty = createApi({ token: "test", pool: { query: async () => ({ rows: [] }) } });
  assert.equal((await request(empty, path)).status, 404);
  const broken = createApi({ token: "test", pool: { query: async () => { throw new Error("private"); } } });
  const failure = await request(broken, path);
  assert.equal(failure.status, 503);
  assert.deepEqual(failure.data, { error: "directory_unavailable" });
  assert.equal(failure.headers["Retry-After"], "5");
});
