// Índice de precios para restaurantes: cambio en un año de los precios que publica ODEPA.
//
//   node scripts/price-index/compute.mjs --from 11-23 --to 2026-12-18 [--source carpeta-con-csv]
//
// Compara cada precio sólo consigo mismo: mismo mercado, variedad, calidad y unidad, en las mismas fechas de
// ambos años. El cambio de un producto es la mediana de esos cambios, así un mercado caro no pesa por serlo.
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const catalog = "https://datos.odepa.gob.cl";
export const datasets = {
  wholesale: { id: "precios-mayoristas-de-frutas-y-hortalizas", url: `${catalog}/dataset/precios-mayoristas-de-frutas-y-hortalizas` },
  consumer: { id: "precios-consumidor", url: `${catalog}/dataset/precios-consumidor` },
};
/** Fewer observations than this in either year and the price is not compared. */
export const MIN_OBSERVATIONS = 3;

/** ODEPA's name → the page's name and its article. Fresh products a kitchen buys every week. */
export const products = {
  Papa: ["Papa", "la"], Cebolla: ["Cebolla", "la"], Pimiento: ["Pimiento", "el"], Repollo: ["Repollo", "el"], Zapallo: ["Zapallo", "el"],
  Tomate: ["Tomate", "el"], Zanahoria: ["Zanahoria", "la"], "Pepino ensalada": ["Pepino", "el"], Cilantro: ["Cilantro", "el"],
  Choclo: ["Choclo", "el"], Ajo: ["Ajo", "el"], Palta: ["Palta", "la"], Lechuga: ["Lechuga", "la"], "Plátano": ["Plátano", "el"], "Limón": ["Limón", "el"],
};
/** Concrete prices at the largest wholesale market, for whoever wants to see pesos. */
export const references = [
  { name: "Papa Asterix, saco de 25 kilos", product: "Papa", variety: "Asterix", quality: "1a nueva(o)", unit: "$/saco 25 kilos" },
  { name: "Tomate larga vida, 18 kilos", product: "Tomate", variety: "Larga vida", quality: "Primera", unit: /18 kilos/ },
  { name: "Cebolla nueva, paquete de 20 unidades", product: "Cebolla", variety: null, quality: "1a nueva(o)", unit: /paquete 20 unidades/ },
];
export const consumerProducts = [
  { name: "Tomate", source: "Tomate|Larga vida|Primera", unit: "$/kilo" },
  { name: "Papa", source: "Papa|Asterix|Primera", unit: "$/kilo" },
];

export function parseLine(line) {
  const out = [];
  let value = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (line[i + 1] === '"') { value += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") { out.push(value); value = ""; }
    else value += c;
  }
  return [...out, value];
}

/** «16342,1052» → 16342.1052. Returns null for anything that is not a positive price. */
export function price(text) {
  const value = Number(text?.includes(",") ? text.replaceAll(".", "").replace(",", ".") : text);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b), half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
};
const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;

export async function* rows(stream) {
  let header;
  for await (const raw of createInterface({ input: stream, crlfDelay: Infinity })) {
    if (!raw) continue;
    const cells = parseLine(header ? raw : raw.replace(/^\uFEFF/, ""));
    if (!header) { header = cells; continue; }
    yield Object.fromEntries(header.map((name, i) => [name, cells[i] ?? ""]));
  }
}

/** Mean price of each cell. A cell is a price that can be compared with itself a year later. */
export function cells(records, keyOf) {
  const groups = new Map();
  for (const record of records) {
    const value = price(record["Precio promedio"]);
    const key = value && keyOf(record);
    if (!key) continue;
    const id = JSON.stringify(key);
    groups.set(id, [...(groups.get(id) ?? []), value]);
  }
  return new Map([...groups].filter(([, values]) => values.length >= MIN_OBSERVATIONS).map(([id, values]) => [id, mean(values)]));
}

export function changes(before, after) {
  return [...after].filter(([id]) => before.has(id)).map(([id, value]) => ({ key: JSON.parse(id), before: before.get(id), after: value, change: value / before.get(id) - 1 }));
}

const percent = (value) => Math.round(value * 100);
const wholesaleKey = (r) => [r.Producto, r.Mercado, r["Variedad / Tipo"], r.Calidad, r["Unidad de comercializacion"]];
const consumerKey = (r) => {
  const product = consumerProducts.find((item) => item.source === r.Producto && item.unit === r.Unidad);
  return product && [product.name, r["Tipo de punto monitoreo"], r["ID region"]];
};

export function summarize({ wholesale, consumer, from, to }) {
  const year = Number(to.slice(0, 4));
  const compared = changes(cells(wholesale.before, wholesaleKey), cells(wholesale.after, wholesaleKey));
  const ranking = Object.entries(products).map(([source, [name, article]]) => {
    const own = compared.filter(({ key }) => key[0] === source);
    if (!own.length) throw new Error(`Sin precios comparables para ${source}`);
    return { name, article, change: percent(median(own.map((item) => item.change))), prices: own.length, markets: new Set(own.map((item) => item.key[1])).size };
  }).sort((a, b) => b.change - a.change);
  const market = compared.filter(({ key }) => /Lo Valledor/.test(key[1]));
  const pesos = references.map(({ name, product, variety, quality, unit }) => {
    const found = market.filter(({ key }) => key[0] === product && (!variety || key[2] === variety) && key[3] === quality && (unit instanceof RegExp ? unit.test(key[4]) : unit === key[4]));
    if (found.length !== 1) throw new Error(`${name}: se esperaba un precio y hay ${found.length}: ${JSON.stringify(found.map((item) => item.key))}`);
    return { name, before: Math.round(found[0].before), after: Math.round(found[0].after), change: percent(found[0].change) };
  });
  const retail = changes(cells(consumer.before, consumerKey), cells(consumer.after, consumerKey));
  const channel = (name, type) => {
    const own = retail.filter(({ key }) => key[0] === name && key[1] === type);
    if (!own.length) throw new Error(`Sin precios de ${type} para ${name}`);
    return percent(median(own.map((item) => item.change)));
  };
  return {
    period: { from: `${year}-${from}`, to, previousFrom: `${year - 1}-${from}`, previousTo: `${year - 1}${to.slice(4)}` },
    source: { name: "ODEPA", license: "Creative Commons Attribution", wholesale: datasets.wholesale.url, consumer: datasets.consumer.url },
    ranking,
    pesos,
    channels: consumerProducts.map(({ name }) => ({ name, supermarket: channel(name, "Supermercado"), fair: channel(name, "Feria libre"), wholesale: ranking.find((item) => item.name === name).change })),
  };
}

export function publicCsv({ period, ranking }) {
  return [
    "producto,cambio_en_un_ano_pct,precios_comparados,mercados_mayoristas,desde,hasta,comparado_desde,comparado_hasta,fuente",
    ...ranking.map((item) => [item.name, item.change, item.prices, item.markets, period.from, period.to, period.previousFrom, period.previousTo, "ODEPA"].join(",")),
  ].join("\n") + "\n";
}

async function open(source, dataset, year) {
  if (source) {
    const file = dataset === "wholesale" ? `precios+mayoristas_${year}.csv` : `precios+consumidor_${year}.csv`;
    return createReadStream(path.join(source, file), "utf8");
  }
  const answer = await fetch(`${catalog}/api/3/action/package_show?id=${datasets[dataset].id}`);
  const resource = (await answer.json()).result.resources.find((item) => item.format === "CSV" && item.name.trim().endsWith(String(year)));
  if (!resource || new URL(resource.url).origin !== catalog) throw new Error(`ODEPA no publica ${dataset} ${year}`);
  const file = await fetch(resource.url);
  if (!file.ok) throw new Error(`${resource.url}: ${file.status}`);
  return Readable.fromWeb(file.body).setEncoding("utf8");
}

async function main(args) {
  const option = (name) => args[args.indexOf(`--${name}`) + 1];
  const from = option("from"), to = option("to"), source = args.includes("--source") ? option("source") : null;
  if (!/^\d\d-\d\d$/.test(from) || !/^\d{4}-\d\d-\d\d$/.test(to)) throw new Error("Uso: --from MM-DD --to AAAA-MM-DD");
  const year = Number(to.slice(0, 4)), wanted = new Set(Object.keys(products));
  const read = async (dataset, y) => {
    const kept = [], start = `${y}-${from}`, end = `${y}${to.slice(4)}`;
    for await (const r of rows(await open(source, dataset, y))) {
      if (dataset === "wholesale" ? wanted.has(r.Producto) && r.Fecha >= start && r.Fecha <= end : r["Fecha inicio"] >= start && r["Fecha inicio"] <= end && consumerKey(r)) kept.push(r);
    }
    return kept;
  };
  const [wb, wa, cb, ca] = await Promise.all([read("wholesale", year - 1), read("wholesale", year), read("consumer", year - 1), read("consumer", year)]);
  const result = summarize({ wholesale: { before: wb, after: wa }, consumer: { before: cb, after: ca }, from, to });
  await writeFile(path.join(root, "src/content/priceIndex.json"), JSON.stringify(result, null, 2) + "\n");
  await writeFile(path.join(root, "public/datos/indice-precios-restaurantes.csv"), publicCsv(result));
  console.table(result.ranking); console.table(result.pesos); console.table(result.channels);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main(process.argv.slice(2));
