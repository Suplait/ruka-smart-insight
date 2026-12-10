import assert from "node:assert/strict";
import { test } from "node:test";
import { profileCandidates } from "./profile-candidates.mjs";

test("normalizes RUT, counts duplicates and excludes conflicted groups from completeness", () => {
  const row = { legalName: "Empresa SpA", activity: "Industria", commune: "Santiago", region: "Metropolitana" };
  const rows = [
    { ...row, rut: "12.345.678-5" },
    { ...row, rut: "123456785" },
    { ...row, rut: "012345678-5", activity: "Otro giro" },
    { ...row, rut: "70.000.000-1", commune: null },
    { ...row, rut: "12.345.678-9" },
  ];
  assert.deepEqual(profileCandidates(rows), {
    rows: 5, invalidRut: 1, uniqueRut: 2, duplicateRows: 2, conflicts: 1,
    complete: 0, present: { legalName: 1, activity: 1, commune: 0, region: 1 },
  });
  assert.equal(profileCandidates(rows.slice(0, 2)).complete, 1);
});

test("rejects unexpected keys and nested values without echoing inputs", () => {
  assert.throws(() => profileCandidates([{ email: "private@example.org" }]), /allowlist/);
  assert.throws(() => profileCandidates([{ legalName: { text: "Empresa" } }]), /allowlist/);
});
