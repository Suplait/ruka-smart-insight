import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { auditDirectory, supplierDigest, rutValid } from "../validate-directory.mjs";

const [, , input, output, reviewedAt, countArg = "1000"] = process.argv;
const count = Number(countArg);
if (!input || !output || !reviewedAt || !Number.isInteger(count) || count < 1 || count > 5000) {
  throw new Error("Pass the private enriched JSONL, new draft file, review date and optional batch size");
}
const rows = (await readFile(input, "utf8")).trim().split("\n").map(line => JSON.parse(line));
const original = JSON.parse(await readFile("config/supplier-profiles.json", "utf8"));
const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const key = value => normalize(value).replace(/[^a-z0-9]/g, "");
const display = value => value.charAt(0).toUpperCase() + value.slice(1).toLocaleLowerCase("es");
const previousRuts = new Set(original.map(profile => key(profile.rut)));
const previousSlugs = new Set(original.map(profile => profile.slug));
const regions = new Map(original.flatMap(profile => profile.registry?.annual ? [[key(profile.registry.annual.region), profile.registry.annual.region]] : []));
const sectorCategories = new Map();
for (const profile of original) {
  const sector = profile.registry?.annual?.sector;
  if (!sector) continue;
  const choices = sectorCategories.get(key(sector)) ?? new Set();
  choices.add(profile.category);
  sectorCategories.set(key(sector), choices);
}
const sources = [
  { label: "SII: nómina de personas jurídicas, noviembre de 2026", url: "https://www.sii.cl/estadisticas/nominas/PUB_NOMBRES_PJ.zip", supports: "identity" },
  { label: "SII: nómina de actividades, noviembre de 2026", url: "https://www.sii.cl/estadisticas/nominas/PUB_NOM_ACTECOS.zip", supports: "activity" },
  { label: "SII: registro empresarial del año comercial 2025", url: "https://www.sii.cl/estadisticas/nominas/PUB_EMPRESAS_PJ_2025.zip", supports: "activity" },
];
const candidates = rows.filter(row => !previousRuts.has(key(row.rut)));
const ranked = candidates.map(row => [
  createHash("sha256").update(`ruka-first-expansion-${reviewedAt}:${key(row.rut).toUpperCase()}`).digest(),
  row,
]).sort(([a], [b]) => Buffer.compare(a, b));
assert.ok(ranked.length >= count, "Not enough new candidates for the requested draft size");
const profiles = ranked.slice(0, count).map(([, row]) => {
  assert.equal(row.sourceCut, "2026-11");
  assert.equal(row.annualYear, 2025);
  const rut = row.rut.replace(/\B(?=(\d{3})+-)/g, ".");
  const rutKey = key(rut);
  const slug = `${normalize(row.legalName).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72).replace(/-$/, "") || "proveedor"}-${rutKey}`;
  assert.ok(rutValid(rut) && !previousRuts.has(rutKey) && !previousSlugs.has(slug));
  const { province, sector, subsector, mainActivity } = row;
  const choices = sectorCategories.get(key(sector));
  const region = regions.get(key(row.region)) ?? row.region;
  return {
    slug, name: row.legalName, legalName: row.legalName, rut, aliases: [],
    category: choices?.size === 1 ? [...choices][0] : "Otros servicios y actividades",
    summary: `RUT ${rut}. Consulta su razón social y las actividades declaradas ante el SII. Comuna informada en el año comercial 2025: ${display(row.commune)}.`,
    identityNote: `Esta razón social figura para el RUT ${rut} en la nómina de personas jurídicas del SII de noviembre de 2026. El registro empresarial 2025 se usa para informar la ubicación histórica.`,
    website: null, channel: null,
    checks: [
      { title: "Identifica al emisor", text: `Compara el RUT ${rut} y la razón social con los datos de la factura antes de asociarla a este proveedor.` },
      { title: "Revisa la ubicación informada", text: "La comuna corresponde al año comercial 2025. Confirma directamente cualquier domicilio o cobertura que necesites para comprar." },
      { title: "Confirma el canal de contacto", text: "Esta ficha no tiene un canal comercial verificado. Confirma el contacto por una fuente independiente antes de enviar datos o dinero." },
    ],
    sources, reviewedAt,
    registry: {
      sourceDate: row.sourceCut, legalType: row.legalType, legalSubtype: display(row.legalSubtype),
      startedAt: null, activities: row.activities.map(({ code, description }) => ({ code, description: display(description), registeredAt: null })),
      annual: { year: 2025, region, province: display(province), commune: display(row.commune),
                sector: display(sector), subsector: display(subsector), mainActivity: display(mainActivity), employees: null },
    },
  };
});
const testApprovals = profiles.map(profile => ({
  slug: profile.slug, status: "approved", entityType: "legal", basis: "public-primary-sources",
  reviewedBy: "Sólo validación local de esquema", sha256: supplierDigest(profile),
}));
const { quarantine } = auditDirectory(profiles, testApprovals);
if (quarantine.length) throw new Error(`Draft rejected: ${quarantine.length} profiles; reasons: ${[...new Set(quarantine.flatMap(row => row.issues))].join(", ")}`);
const draft = { profiles, lastmod: Object.fromEntries(profiles.map(profile => [profile.slug, reviewedAt])) };
await writeFile(output, JSON.stringify(draft, null, 2) + "\n", { flag: "wx", mode: 0o600 });
console.log(JSON.stringify({ draftProfiles: profiles.length, approvalsWritten: 0 }));
