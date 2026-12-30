import { createHash } from "node:crypto";
import { marketBySlug, productBySlug } from "./catalog.mjs";
import { ORIGIN, SECTION } from "./facts.mjs";
import { toIso } from "./history.mjs";
import { document_ } from "./layout.mjs";
import { markdown } from "./markdown.mjs";
import { buildModel } from "./model.mjs";
import { productPage } from "./product-page.mjs";
import { dataPage, hubPage, marketPage } from "./section-pages.mjs";

const COLUMNS = ["fecha", "mercado", "producto", "variedad", "calidad", "unidad", "precio_promedio_con_iva", "precio_minimo_con_iva", "precio_maximo_con_iva", "precio_por_kilo_o_unidad", "medida"];
/** The market of most references: without it the section is not up to date, whatever the others say. */
const REFERENCE = "lo-valledor";
/** Whether this version of the catalog can draw a page. After going back to an older release some may be unknown. */
export const drawable = (path) => {
  const name = path.slice(SECTION.length + 1);
  return !name || name === "datos" || productBySlug.has(name) || marketBySlug.has(name.replace(/^mercado\//, ""));
};
/** A cell that starts like a formula is kept as text when a spreadsheet opens the file. */
const cell = (value) => {
  const text = String(value ?? "").replace(/^([=+@\t-])/, "'$1");
  return /[";\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
const csv = (rows) => `\ufeff${rows.map((row) => row.map(cell).join(";")).join("\r\n")}\r\n`;
const unitOf = (unit) => unit.replace(/^\$\//, "");

const marketRows = (model, slug) => model.marketTables.get(slug).flatMap(({ product, rows }) => rows.map((row) => [row.date, marketBySlug.get(slug).short, product.name, row.variety, row.quality, unitOf(row.unit), row.price, row.min, row.max, row.each ? Math.round(row.each) : "", row.kind ?? ""]));
const historyRows = (item) => item.days.map(({ day, price, quality }) => [toIso(day), marketBySlug.get(item.market).short, item.product.name, item.variety, quality, unitOf(item.unit), price]);

const sitemap = (pages) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `  <url><loc>${ORIGIN}${page.path}</loc><lastmod>${page.modified}</lastmod></url>`).join("\n")}\n</urlset>\n`;

/**
 * Every file of the section. `state.pages` remembers what each page said, so its date only moves when the content does,
 * and which pages exist: once a product has a page it keeps it, also out of season.
 */
export async function renderSection({ history, frame, today, status }) {
  const pages = history.state.pages ?? {};
  const published = Object.keys(pages).filter((path) => path.startsWith(`${SECTION}/`)).map((path) => path.slice(SECTION.length + 1)).filter((slug) => productBySlug.has(slug));
  const model = await buildModel({ load: (slug) => history.series(slug), consumer: history.consumer, ...history.days(), published });
  if (model.items.length < 40) throw new Error(`Sólo ${model.items.length} productos tienen datos suficientes`);
  const bySlug = new Map(model.items.map((item) => [item.product.slug, item]));
  const files = new Map();
  const next = {};
  const all = [hubPage(model, {}), ...model.items.map((item) => productPage(item, { bySlug })), ...[...model.lastDays.keys()].map((slug) => marketPage(model, marketBySlug.get(slug), {})), dataPage(model, {})];
  for (const page of all) {
    const before = pages[page.path];
    const hash = createHash("sha256").update(JSON.stringify([page.title, page.description, page.body.toString(), page.data ?? null])).digest("hex").slice(0, 16);
    page.published = before?.published ?? today;
    page.modified = before?.hash === hash ? before.modified : today;
    next[page.path] = { hash, published: page.published, modified: page.modified };
    const name = page.path.slice(SECTION.length + 1);
    files.set(`html/${name ? `${name}/` : ""}index.html`, document_(frame.html, page, frame.site));
    files.set(`md/${name || "index"}.md`, markdown(page, ORIGIN));
  }
  // A page of a newer release keeps its record, so it returns with it; the others go on.
  for (const path of Object.keys(pages)) if (!drawable(path)) next[path] = pages[path];
  const lost = Object.keys(pages).filter((path) => !next[path]);
  if (lost.length) throw new Error(`Faltarían páginas ya publicadas: ${lost.join(", ")}`);
  // Outside of html/, so they have no address of their own: api/prices/download.js hands them over.
  for (const item of model.items) files.set(`csv/${item.product.slug}.csv`, csv([COLUMNS.slice(0, 7), ...historyRows(item)]));
  const current = [];
  for (const slug of model.lastDays.keys()) {
    const rows = marketRows(model, slug);
    files.set(`csv/mercado/${slug}.csv`, csv([COLUMNS, ...rows]));
    current.push(...rows);
  }
  files.set("csv/hoy.csv", csv([COLUMNS, ...current]));
  files.set("html/sitemap.xml", sitemap(all));
  files.set("html/estado.json", `${JSON.stringify({ ...status, fecha: toIso(model.lastDays.get(REFERENCE) ?? 0) })}\n`);
  history.state.pages = next;
  return { files, model };
}
