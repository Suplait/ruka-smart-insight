import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { prepareExpansion } from "./expansion.mjs";

const [profile] = JSON.parse(await readFile("config/supplier-profiles.json", "utf8"));
const [approval] = JSON.parse(await readFile("config/supplier-approvals.json", "utf8"));
const now = new Date("2026-12-11T15:00:00Z");
const fixture = {
  version: 1, id: "test-expansion", sourceSha256: "0".repeat(64),
  profiles: [profile], approvals: [approval], lastmod: { [profile.slug]: profile.reviewedAt },
};
function prepare(bundle, digest) {
  const bytes = Buffer.from(JSON.stringify(bundle));
  return prepareExpansion(bytes, digest ?? createHash("sha256").update(bytes).digest("hex"), now);
}

test("binds projection and lastmod to exact reviewed bytes", () => {
  const [record] = prepare(fixture).records;
  assert.equal(record.rut, profile.rut.replaceAll(".", ""));
  assert.equal(record.lastmod, profile.reviewedAt);
  assert.equal(record.projection.summary, undefined);
  assert.equal(record.projection.activities[0].registeredAt, undefined);
  assert.throws(() => prepare(fixture, "f".repeat(64)), /approved release/);
});

test("rejects private or incomplete rows, duplicate identity and invented dates", () => {
  assert.throws(() => prepare({
    ...fixture, profiles: [{ ...profile, customerId: 15 }],
  }), /editorial approval/);
  assert.throws(() => prepare({
    ...fixture, lastmod: { [profile.slug]: "2099-01-01" },
  }), /substantive lastmod/);
  assert.throws(() => prepare({
    ...fixture, profiles: [profile, profile], approvals: [approval, approval],
    lastmod: { [profile.slug]: profile.reviewedAt, extra: profile.reviewedAt },
  }), /editorial approval/);
});
