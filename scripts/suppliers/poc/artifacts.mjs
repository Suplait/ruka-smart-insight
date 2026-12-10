import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export async function loadArtifacts() {
  const directory = resolve(".supplier-poc");
  const [sample, template, { renderProfile }] = await Promise.all([
    readFile(resolve(directory, "sample.json"), "utf8"),
    readFile(resolve(directory, "template.html"), "utf8"),
    import(pathToFileURL(resolve(directory, "render.js")).href),
  ]);
  return { records: JSON.parse(sample), render: (profile) => renderProfile(profile, template) };
}
