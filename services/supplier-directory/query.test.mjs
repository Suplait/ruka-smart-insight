import assert from "node:assert/strict";
import { test } from "node:test";
import { createDirectoryQuery } from "./query.mjs";

test("retries transient acquisition once before sending SQL", async () => {
  let acquisitions = 0;
  let executions = 0;
  let released = 0;
  const query = createDirectoryQuery({
    async connect() {
      if (++acquisitions === 1) throw Object.assign(new Error("connection dropped"), { code: "ECONNRESET" });
      return { async query(...args) { executions++; return args; }, release() { released++; } };
    },
  });
  assert.deepEqual(await query("SELECT $1", [1]), ["SELECT $1", [1]]);
  assert.deepEqual([acquisitions, executions, released], [2, 1, 1]);
});

test("does not retry a failed SQL statement or permanent authentication failure", async () => {
  const failure = Object.assign(new Error("authentication failed"), { code: "28P01" });
  let acquisitions = 0;
  let released;
  await assert.rejects(createDirectoryQuery({
    async connect() { acquisitions++; throw failure; },
  })("SELECT 1"), failure);
  assert.equal(acquisitions, 1);
  await assert.rejects(createDirectoryQuery({
    async connect() {
      acquisitions++;
      return { async query() { throw failure; }, release(error) { released = error; } };
    },
  })("SELECT 1"), failure);
  assert.equal(acquisitions, 2);
  assert.equal(released, failure);
});
