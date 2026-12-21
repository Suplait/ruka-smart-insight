import { readFile, writeFile } from "node:fs/promises";
import { routeAssetTags } from "../../prerender-route-assets.mjs";
import { auditDirectory, supplierDigest } from "../validate-directory.mjs";

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const profiles = await readJson("config/supplier-profiles.json");
const approvals = await readJson("config/supplier-approvals.json");
const sample = profiles.slice(0, 20);
const { accepted, quarantine } = auditDirectory(sample, approvals);
if (accepted.length !== 20 || quarantine.length) throw new Error("Expected 20 approved PoC profiles");
const template = await readFile("dist/index.html", "utf8");
if (!template.includes("<!-- SEO:START -->") || !template.includes("<!-- APP:START -->")) {
  throw new Error("Missing PoC document markers");
}
await writeFile(".supplier-poc/sample.json", JSON.stringify(accepted.map((profile) => ({
  profile,
  revision: supplierDigest(profile),
}))));
// The profile's styles live in its lazy chunk: link them, or the server HTML would paint unstyled.
const assetTags = routeAssetTags(await readJson("dist/.vite/manifest.json"), "src/pages/Suppliers.tsx", template);
await writeFile(".supplier-poc/template.html", template.replace("</head>", () => `    ${assetTags}\n  </head>`));
