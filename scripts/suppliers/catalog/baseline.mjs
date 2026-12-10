import { readFile } from "node:fs/promises";
import { auditDirectory, supplierDigest } from "../validate-directory.mjs";

export const projectProfile = (profile) => ({
  rut: profile.rut.replaceAll(".", ""),
  slug: profile.slug,
  legal_name: profile.legalName,
  name: profile.name,
  aliases: profile.aliases,
  activities: (profile.registry?.activities ?? []).map(({ code, description }) => ({ code, description })),
  commune: profile.registry?.annual?.commune ?? null,
  region: profile.registry?.annual?.region ?? null,
  website: profile.website,
  category: profile.category,
  reviewed_at: profile.reviewedAt,
});

export async function readBaseline() {
  const [profiles, approvals, release] = await Promise.all(
    ["profiles", "approvals", "release"].map(async (part) =>
      JSON.parse(await readFile(`config/supplier-${part}.json`, "utf8"))
    ),
  );
  const audit = auditDirectory(profiles, approvals);
  const ordered = [...profiles].sort((a, b) => a.slug.localeCompare(b.slug));
  const reviewed = new Map(release.records.map(({ slug, sha256 }) => [slug, sha256]));
  if (audit.quarantine.length || release.version !== 1 || release.count !== 1000 ||
      profiles.length !== release.count || release.records.length !== release.count ||
      reviewed.size !== release.count || supplierDigest(ordered) !== release.datasetSha256 ||
      profiles.some((profile) => reviewed.get(profile.slug) !== supplierDigest(profile))) {
    throw new Error("Supplier catalog does not match the exact approved release");
  }
  const records = profiles.map((profile) => ({
    ...projectProfile(profile),
    release_id: release.id,
    dataset_sha256: release.datasetSha256,
    profile_sha256: reviewed.get(profile.slug),
  }));
  return { profiles, records, release };
}
