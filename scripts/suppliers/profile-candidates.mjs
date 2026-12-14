import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { rutValid } from "./validate-directory.mjs";

const required = ["legalName", "activity", "commune", "region"];
const allowed = ["rut", ...required, "name", "website"];

export function profileCandidates(rows) {
  if (!Array.isArray(rows)) throw new Error("Expected an array of public candidate records");
  const groups = new Map();
  const present = Object.fromEntries(required.map(field => [field, 0]));
  let invalidRut = 0;
  for (const row of rows) {
    if (!row || Array.isArray(row) || typeof row !== "object" ||
        Object.entries(row).some(([field, value]) => !allowed.includes(field) ||
          (value !== null && typeof value !== "string"))) {
      throw new Error("Candidate export violates the public field allowlist");
    }
    const input = row.rut?.trim().toUpperCase() ?? "";
    const match = /^(\d{7,9}|\d{1,3}(?:\.\d{3}){2})-?([0-9K])$/.exec(input);
    const body = match?.[1].replaceAll(".", "").replace(/^0+/, "");
    const rut = body && `${body.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}-${match[2]}`;
    if (!rut || !rutValid(rut)) {
      invalidRut++;
      continue;
    }
    const values = required.map(field => row[field]?.trim().replace(/\s+/g, " ") || "");
    const group = groups.get(rut) ?? new Set();
    group.add(JSON.stringify(values));
    groups.set(rut, group);
  }
  let conflicts = 0;
  let complete = 0;
  for (const group of groups.values()) {
    if (group.size !== 1) {
      conflicts++;
      continue;
    }
    const values = JSON.parse(group.values().next().value);
    values.forEach((value, index) => { if (value) present[required[index]]++; });
    if (values.every(Boolean)) complete++;
  }
  return {
    rows: rows.length, invalidRut, uniqueRut: groups.size,
    duplicateRows: rows.length - invalidRut - groups.size,
    conflicts, complete, present,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw new Error("Pass an authorized, allowlisted JSON export");
  const rows = JSON.parse(await readFile(process.argv[2], "utf8"));
  console.log(JSON.stringify(profileCandidates(rows)));
}
