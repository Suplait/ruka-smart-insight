import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { prepareV3Candidates } from "./v3-candidates.mjs";

const row = { rut: "50000000-7", legalName: "Proveedor SpA", activity: "Venta de alimentos", commune: "Santiago" };
const encode = rows => Buffer.from(JSON.stringify(rows));
const digest = bytes => createHash("sha256").update(bytes).digest("hex");

test("preserves allowlisted candidates awaiting registry enrichment", () => {
  const bytes = encode([row]);
  assert.deepEqual(prepareV3Candidates(bytes, digest(bytes)), [row]);
});

test("rejects wrong digest, duplicate identities, personal RUTs and private fields", () => {
  const bytes = encode([row]);
  assert.throws(() => prepareV3Candidates(bytes, "0".repeat(64)), /SHA-256/);
  for (const rows of [[row, row], [{ ...row, rut: "12345678-5" }], [{ ...row, email: "private@example.com" }]]) {
    const payload = encode(rows);
    assert.throws(() => prepareV3Candidates(payload, digest(payload)), /candidate/);
  }
});
