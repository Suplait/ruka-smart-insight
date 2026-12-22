import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { preservePublicEmails } from "./public-email-html.mjs";
import { composeDocument, routeAssetTags } from "./prerender-route-assets.mjs";
import { pricesTemplate } from "./prices/template.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pageModified = JSON.parse(await readFile(path.join(projectRoot, "src/content/pageModified.json"), "utf8"));
const distIndexPath = path.join(projectRoot, "dist", "index.html");
const ssrDirectory = path.join(projectRoot, ".prerender-ssr");
const ssrEntryPath = path.join(ssrDirectory, "entry-prerender-ssr.js");
const baseHtml = await readFile(distIndexPath, "utf8");
// Written by `vite build --manifest`. It names the hashed chunk and stylesheets of each lazy page.
const manifestDirectory = path.join(projectRoot, "dist", ".vite");
const manifest = await readFile(path.join(manifestDirectory, "manifest.json"), "utf8").then(JSON.parse, () => undefined);
// React's development Suspense diagnostics contain local filesystem paths.
// Load the server renderer in production mode before importing the SSR bundle.
process.env.NODE_ENV = "production";
const {
  prerenderPaths,
  renderPrerenderedPage,
  blogSitemapEntries = [],
  blogLlmsEntries = [],
  discoveryEntries = [],
  routeEntries = {},
  PRICES_BODY,
  renderPricesFrame,
} = await import(`${ssrEntryPath}?build=${Date.now()}`);

// Routes that ship their own stylesheet and chunk in the head, so the server HTML paints styled before the app
// mounts. Without the manifest there is no way to name those files: fail instead of publishing an unstyled page.
const assetTags = (pathName) => {
  if (!routeEntries[pathName]) return "";
  if (!manifest) throw new Error(`Missing dist/.vite/manifest.json: build the client with "vite build --manifest" (needed by ${pathName})`);
  return routeAssetTags(manifest, routeEntries[pathName], baseHtml);
};

const renderDocument = (pathName) => {
  const template = pathName === "/herramientas/consultar-correo-intercambio-sii"
    ? baseHtml.replace(/<!-- Google Tag Manager \(noscript\) -->[\s\S]*?<!-- End Google Tag Manager \(noscript\) -->/, "")
    : baseHtml;
  return composeDocument(template, renderPrerenderedPage(pathName), assetTags(pathName));
};

for (const pathName of prerenderPaths) {
  const html = preservePublicEmails(renderDocument(pathName), pathName);
  if (pathName === "/") {
    await writeFile(distIndexPath, html, "utf8");
    continue;
  }

  const routeDirectory = path.join(projectRoot, "dist", pathName.slice(1));
  await mkdir(routeDirectory, { recursive: true });
  await writeFile(path.join(routeDirectory, "index.html"), html, "utf8");
}

const escapeXml = (value) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

const sitemapPath = path.join(projectRoot, "dist", "sitemap.xml");
let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.entries({ ...Object.fromEntries(discoveryEntries.map(entry => [entry.path, entry.lastmod])), ...pageModified }).map(([routePath, lastmod]) => {
  if (!prerenderPaths.includes(routePath)) throw new Error(`Unrendered sitemap route: ${routePath}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) throw new Error(`Invalid lastmod: ${routePath}`);
  const priority = discoveryEntries.find(({ path }) => path === routePath)?.priority;
  return `  <url>\n    <loc>https://www.ruka.ai${escapeXml(routePath)}</loc>\n    <lastmod>${lastmod}</lastmod>${priority ? `\n    <priority>${priority}</priority>` : ""}\n  </url>`;
}).join("\n")}
</urlset>`;
sitemap = sitemap.replace(/\s*<!-- BLOG:START -->[\s\S]*?<!-- BLOG:END -->\s*/, "\n");
const sitemapBlog = blogSitemapEntries
  .map(({ path: routePath, lastmod }) => [
    "  <url>",
    `    <loc>https://www.ruka.ai${escapeXml(routePath)}</loc>`,
    `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
    "  </url>",
  ].join("\n"))
  .join("\n");
sitemap = sitemap.replace(
  "</urlset>",
  `  <!-- BLOG:START -->\n${sitemapBlog}\n  <!-- BLOG:END -->\n</urlset>`,
);
await writeFile(sitemapPath, sitemap, "utf8");

const llmsPath = path.join(projectRoot, "dist", "llms.txt");
let llms = await readFile(llmsPath, "utf8");
const llmsBlog = [
  "## Guías del blog",
  "",
  "- [Blog de Ruka](https://www.ruka.ai/blog): guías prácticas para automatizar trabajo operativo sobre los sistemas existentes.",
  ...blogLlmsEntries.map(({ title, path: routePath, description }) =>
    `- [${title}](https://www.ruka.ai${routePath}): ${description}`),
].join("\n");
llms = llms.replace(
  /<!-- BLOG:START -->[\s\S]*?<!-- BLOG:END -->/,
  `<!-- BLOG:START -->\n${llmsBlog}\n<!-- BLOG:END -->`,
);
// The same answers the home page prints; validate-seo.mjs checks both against the contract.
const { faq: homeFaq } = JSON.parse(await readFile(path.join(projectRoot, "src/content/v3/seoContract.json"), "utf8"));
llms = llms.replace("## Páginas principales", () => `## Respuestas cortas\n\nFuente: https://www.ruka.ai/\n\n${homeFaq.map(({ question, answer }) => `- **${question}** ${answer}`).join("\n")}\n\n## Páginas principales`);
// The supplier profiles have their own index and the sitemap: listed here they would bury the pages about Ruka.
await writeFile(llmsPath, `${llms}\n\n## Conexiones y ejemplos prácticos\n\n${discoveryEntries.filter((entry) => !entry.path.startsWith("/proveedores/")).map((entry) => `- [${entry.title}](https://www.ruka.ai${entry.path}): ${entry.description}`).join("\n")}\n`, "utf8");

// /precios-mayoristas is filled every day on the server (scripts/prices/update.mjs) with this frame of the site.
const pricesFrame = renderPricesFrame();
await writeFile(path.join(projectRoot, ".prices-frame.json"), JSON.stringify({
  html: preservePublicEmails(pricesTemplate({
    baseHtml,
    frame: pricesFrame,
    bodyText: PRICES_BODY,
    manifest: JSON.parse(await readFile(path.join(manifestDirectory, "precios.json"), "utf8")),
  }), "/precios-mayoristas"),
  site: pricesFrame.site,
}), "utf8");

// The manifest stays out of the published site (deploy/azure/package.sh ships dist whole); later build steps and
// validate-seo.mjs read this copy.
if (manifest) {
  await copyFile(path.join(manifestDirectory, "manifest.json"), path.join(projectRoot, ".prerender-manifest.json"));
  await rm(manifestDirectory, { recursive: true, force: true });
}
await rm(ssrDirectory, { recursive: true, force: true });
console.log(`Generated route-specific server HTML for ${prerenderPaths.length} routes.`);
