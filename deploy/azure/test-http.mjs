import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const origin = process.argv[2];
const get = async (route, status, headers = {}, method = "GET") => {
  const response = await fetch(new URL(route, origin), {
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
    headers: { "User-Agent": "Googlebot" },
  });
  assert.equal(response.status, status, route);
  assert.equal(response.headers.get("x-frame-options"), "DENY", route);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff", route);
  for (const [key, expected] of Object.entries(headers)) {
    assert.equal(response.headers.get(key), expected, `${route}: ${key}`);
  }
  return response.text();
};

const dirs = await readdir("dist/proveedores", { withFileTypes: true });
const supplier = dirs.find((dir) => dir.isDirectory() && dir.name !== "pagina").name;
for (const route of ["/", "/herramientas/consultar-correo-intercambio-sii", `/proveedores/${supplier}`, "/blog", "/ayuda"]) {
  const html = await get(route, 200);
  assert.match(html, /<title[^>]*>[^<]+<\/title>/);
  assert.equal(html, await readFile(`dist${route === "/" ? "" : route}/index.html`, "utf8"), route);
  if (route.startsWith("/proveedores/")) assert.match(html, /application\/ld\+json/);
}
await get(`/proveedores/${supplier}/?utm_source=test`, 200);
await get("/proveedores/pagina/2", 200);
await get("/proveedores/pagina/999999", 404);
await get("/proveedores/no-existe-qa", 404);
await get("/blog/no-existe-qa", 404);
await get("/no-existe-qa", 404);
await get("/supplier-data/test.json", 404, { "x-robots-tag": "noindex, nosnippet" }, "HEAD");
for (const route of ["/blog.md", "/readable/blog.md"]) {
  await get(route, 200, {
    "content-type": "text/markdown; charset=utf-8",
    "x-robots-tag": "noindex, follow",
  });
}
await get("/expedientes/registrar-compras-toteat.pdf", 200, {
  "content-type": "application/pdf",
  link: '<https://www.ruka.ai/procesos/registrar-compras-toteat>; rel="canonical"',
});
await get("/rss.xml", 200, { "content-type": "application/rss+xml; charset=utf-8" });
await get("/sitemap.xml", 200, { "content-type": "application/xml; charset=utf-8" });
await get("/robots.txt", 200, { "content-type": "text/plain; charset=utf-8" });
await get("/llms-full.txt", 200, { "x-robots-tag": "noindex, follow" });
await get("/one/contacto/", 200, { "x-robots-tag": "noindex, follow" });
for (const slug of ["quien-factura", "tres-proveedores", "por-pagar", "que-subio"]) {
  await get(`/empieza/${slug}?utm_source=facebook&utm_medium=paid_social`, 200, { "x-robots-tag": "noindex, follow" });
}
await get("/empieza/no-existe", 404);
// The new landing moved from /v3 to the root: the old address keeps the campaign query.
await get("/v3", 301, { location: "/" });
await get("/v3/", 301, { location: "/" });
await get("/v3?utm_source=test", 301, { location: "/?utm_source=test" });
assert.match(await get("/", 200, { "x-robots-tag": null }), /<h1[^>]*>Agentes de IA que cuidan (?:<span>)?el margen de tu negocio\./);
await get("/works", 301, { location: "/one" });
await get("/works/contacto", 301, { location: "/one/contacto" });
await get("/precios?utm_source=test", 301, { location: "/?utm_source=test#precios" });
await get("/v2/old", 301, { location: "/" });
await get("/precios/", 301, { location: "/#precios" });
await get("/herramientas/correo-tributario-sii?rut=77.525.124-7", 301, { location: "/herramientas/consultar-correo-intercambio-sii?rut=77.525.124-7" });
await get("/api/tools/sii-exchange-lookup", 405, { allow: "POST", "cache-control": "no-store" });
await get("/api/openapi.json", 200);
assert.match(await get("/api/webinar", 410, { "x-robots-tag": "noindex, nofollow, noarchive" }), /<html/);
assert.equal(await get("/webinar/", 410, {}, "HEAD"), "");
await get("/api/suppliers/search?q=tomate", 503, { "cache-control": "no-store", "retry-after": "5" });
await get("/api/suppliers/search", 405, { allow: "GET" }, "POST");
await get("/api/supplier-poc?slug=test", 404, { "cache-control": "private, no-store" });
await get("/proveedores-poc/test", 404, { "x-robots-tag": "noindex, nofollow" });
await get("/api/unknown", 404);
await get("/blog", 200, {
  "cache-control": "public, max-age=0, must-revalidate",
  "cloudflare-cdn-cache-control": "public, max-age=300, stale-while-revalidate=60",
});
const asset = (await readdir("dist/assets")).find((name) => name.endsWith(".js"));
await get(`/assets/${asset}`, 200, { "cache-control": "public, max-age=31536000, immutable" }, "HEAD");
await get("/assets/ruka-digital-operator-hero.webp", 200, {
  "cache-control": "public, max-age=0, must-revalidate",
}, "HEAD");
await get("/assets/no-existe-qa.js", 404, { "cache-control": "no-store" });
const siiPath = "/herramientas/consultar-correo-intercambio-sii";
const siiHTML = await get(`${siiPath}?rut=77.525.124-7`, 200, { "referrer-policy": "no-referrer", "content-encoding": "gzip" });
assert.match(siiHTML, /<link[^>]+rel="canonical"[^>]+href="https:\/\/www\.ruka\.ai\/herramientas\/consultar-correo-intercambio-sii"/);
const siiGraph = JSON.parse(siiHTML.match(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])["@graph"];
for (const type of ["WebApplication", "FAQPage", "BreadcrumbList", "Organization"]) {
  assert.ok(siiGraph.some((entity) => entity["@type"] === type), type);
}
assert.equal(siiGraph.find((entity) => entity["@type"] === "WebApplication").subjectOf["@type"], "HowTo");
const article = siiHTML.match(/<article[^>]+aria-labelledby="guia-dte"[^>]*>(.*?)<\/article>/s)[1];
assert.ok(article.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length >= 1500);
const invalidSii = await fetch(new URL("/api/tools/sii-exchange-lookup", origin), {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ rut: "77.525.124-6" }),
});
assert.equal(invalidSii.status, 400);
assert.deepEqual(await invalidSii.json(), { error: "invalid_rut" });
// The daily prices are served from shared storage through the links that release.sh leaves in dist.
for (const route of ["/precios-mayoristas", "/precios-mayoristas/", "/precios-mayoristas/papa", "/precios-mayoristas/mercado/lo-valledor", "/precios-mayoristas/datos"]) {
  const html = await get(route, 200, { "cache-control": "public, max-age=0, must-revalidate", "x-robots-tag": null });
  assert.match(html, new RegExp(`<link rel="canonical" href="https://www\\.ruka\\.ai${route.replace(/\/$/, "")}">`));
  assert.doesNotMatch(html, /<div id="root"/, `${route}: loads the app of the site`);
  for (const [, file] of html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)) await get(file, 200, {}, "HEAD");
}
for (const route of ["/precios-mayoristas.md", "/precios-mayoristas/papa.md", "/precios-mayoristas/mercado/lo-valledor.md"]) {
  await get(route, 200, { "content-type": "text/markdown; charset=utf-8", "x-robots-tag": "noindex, follow" });
}
await get("/precios-mayoristas/sitemap.xml", 200);
// The files of prices have no address of their own: they leave in exchange for an e-mail address (api/prices/download.js).
for (const route of ["/precios-mayoristas/papa.csv", "/precios-mayoristas/hoy.csv", "/precios-mayoristas/mercado/talca.csv"]) await get(route, 404);
await get("/api/prices/download", 405, { allow: "POST", "cache-control": "no-store" });
const downloadPrices = (email, accept) => fetch(new URL("/api/prices/download", origin), { method: "POST", headers: { Accept: accept }, body: new URLSearchParams({ email, file: "papa", page: "/precios-mayoristas/papa" }) });
const wrongAddress = await downloadPrices("ana", "application/json");
assert.equal(wrongAddress.status, 400);
assert.match((await wrongAddress.json()).message, /no parece válido/);
assert.match(await (await downloadPrices("ana", "text/html")).text(), /href="\/precios-mayoristas\/papa#fuente"/);
await get("/precios-mayoristas/no-existe-qa", 404);
assert.equal(JSON.parse(await get("/precios-mayoristas/estado.json", 200)).problema, null);
console.log("Azure HTTP contract verified.");
