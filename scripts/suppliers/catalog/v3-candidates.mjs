import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { rutValid } from "../validate-directory.mjs";
import { runSql } from "./psql.mjs";

const allowed = new Set(["rut", "legalName", "activity", "commune"]);
const corporateRut = /^(?:[5-9][0-9]{7}|[1-9][0-9]{8})-[0-9K]$/;

export function prepareV3Candidates(bytes, sha256) {
  if (createHash("sha256").update(bytes).digest("hex") !== sha256) {
    throw new Error("V3 export does not match SHA-256");
  }
  const rows = JSON.parse(bytes);
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 500) {
    throw new Error("Invalid V3 candidate batch size");
  }
  const ruts = new Set();
  for (const row of rows) {
    if (!row || typeof row.rut !== "string" || !corporateRut.test(row.rut) || !rutValid(row.rut.replace(/\B(?=(\d{3})+-)/g, ".")) ||
        ruts.has(row.rut) || !row.legalName ||
        Object.entries(row).some(([key, value]) => !allowed.has(key) || typeof value !== "string" ||
          value.length > 300 || !value.trim() || /[\u0000-\u001f\u007f]/.test(value))) {
      throw new Error("Invalid V3 candidate record");
    }
    ruts.add(row.rut);
  }
  return rows;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , file, sha256, option] = process.argv;
  if (!file || !/^[0-9a-f]{64}$/.test(sha256 ?? "") || (option && option !== "--exclude-published")) {
    throw new Error("Pass the private V3 candidate export and its SHA-256");
  }
  const rows = prepareV3Candidates(await readFile(file), sha256);
  const published = option ? new Set(runSql(
    `SELECT rut FROM directory.suppliers WHERE rut IN (${rows.map(({ rut }) => `'${rut}'`).join(", ")})`,
  ).trim().split("\n")) : new Set();
  const candidates = rows.filter(({ rut }) => !published.has(rut));
  process.stdout.write(["rut", ...candidates.map(({ rut }) => rut), ""].join("\n"));
  if (option) console.error(JSON.stringify({ candidates: candidates.length, existing: rows.length - candidates.length }));
}
