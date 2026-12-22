import { readWorkbook, serialDate } from "./xlsx.mjs";

/** Reads the two shapes in which ODEPA publishes the same wholesale prices: the daily bulletin and the yearly open data. */

const plain = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export const tidy = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

/**
 * Markets by the name each source gives them. Left out on purpose: Limarí always arrives a day late, and «Mapocho venta
 * directa» has repeated the rows of Lo Valledor.
 */
const MARKET_NAMES = {
  "lo-valledor": ["lo valledor", "mercado mayorista lo valledor de santiago"],
  "vega-central-mapocho": ["vega central mapocho", "vega central mapocho de santiago"],
  "la-calera": ["femacal", "femacal de la calera"],
  "la-serena": ["la palmera", "terminal la palmera de la serena"],
  talca: ["macroferia talca", "macroferia regional de talca"],
  chillan: ["agrochillan", "terminal hortofruticola agro chillan"],
  concepcion: ["vega monumental", "vega monumental concepcion"],
  temuco: ["vega modelo temuco", "vega modelo de temuco"],
  "puerto-montt": ["lagunita pto montt", "feria lagunitas de puerto montt"],
  arica: ["agronor", "agricola del norte s a de arica"],
};
const IGNORED_MARKETS = new Set(["solcoagro", "comercializadora del agro de limari", "mapocho vta dir", "mapocho venta directa de santiago"]);
const MARKET_BY_NAME = new Map(Object.entries(MARKET_NAMES).flatMap(([slug, names]) => names.map((name) => [name, slug])));
/** Slug of a market, null when it is left out on purpose, undefined when nobody has seen that name. */
export const marketSlug = (name) => (IGNORED_MARKETS.has(plain(name)) ? null : MARKET_BY_NAME.get(plain(name)));

const HEADERS = { producto: "product", variedad: "variety", "variedad tipo": "variety", calidad: "quality", volumen: "volume", "precio maximo": "max", "precio minimo": "min", "precio promedio": "avg", "unidad de comercializacion": "unit", origen: "origin" };
/** «Varidad» and «Variedades» have both been seen in the bulletin. */
const headerKey = (value) => HEADERS[plain(value)] ?? (/^vari/.test(plain(value)) ? "variety" : /^unidad de/.test(plain(value)) ? "unit" : undefined);

export const PLAIN_VARIETY = "Sin especificar";
/** Names go straight to public pages: only what a name needs, and never a long text. */
const label = (value) => tidy(value).replace(/[^\p{L}\d .,()/$%'-]/gu, "").slice(0, 60).trim();
/** One price as ODEPA reports it. `volume` in units of sale; prices in pesos with VAT. */
function quote(raw) {
  const { min, max, avg } = raw;
  if (![min, max, avg].every((value) => Number.isFinite(value) && value > 0) || min > max || avg < min * 0.99 || avg > max * 1.01) return null;
  return { ...raw, product: tidy(raw.product), variety: label(raw.variety) || PLAIN_VARIETY, quality: label(raw.quality), unit: label(raw.unit), origin: tidy(raw.origin), volume: Number.isFinite(raw.volume) ? raw.volume : 0 };
}

/**
 * The daily bulletin: one sheet per market and kind, each with its own date in the «Día:» row.
 * @returns {{ sheets: { market: string, kind: string, date: string, quotes: object[], dropped: number }[], unknown: string[] }}
 */
export function parseBulletin(buffer) {
  const sheets = [];
  const unknown = [];
  for (const sheet of readWorkbook(buffer)) {
    const [, kind, marketName] = sheet.name.match(/^(Frutas|Hortalizas)_(.+)$/) ?? [];
    if (!kind) continue;
    const market = marketSlug(marketName);
    if (market === null) continue;
    if (market === undefined) {
      unknown.push(sheet.name);
      continue;
    }
    let date;
    let columns;
    const quotes = [];
    let dropped = 0;
    for (const { cells } of sheet.rows()) {
      if (!columns) {
        if (/^dia\b/.test(plain(cells.A)) && typeof cells.B === "number") date = serialDate(cells.B);
        if (plain(cells.A) === "producto") columns = Object.entries(cells).map(([column, value]) => [column, headerKey(value)]).filter(([, key]) => key);
        continue;
      }
      const raw = Object.fromEntries(columns.map(([column, key]) => [key, cells[column]]));
      if (!raw.product || !raw.unit || typeof raw.avg !== "number") continue;
      const read = quote(raw);
      if (read) quotes.push(read);
      else dropped += 1;
    }
    if (!date || !columns || !["variety", "quality", "min", "max", "avg", "unit"].every((key) => columns.some(([, found]) => found === key))) {
      if (quotes.length || columns) throw new Error(`bulletin: sheet «${sheet.name}» has another layout`);
      continue;
    }
    sheets.push({ market, kind, date, quotes, dropped });
  }
  if (!sheets.length) throw new Error("bulletin: no price sheets");
  return { sheets, unknown };
}

/** Splits one CSV record; ODEPA quotes some files and not others. */
export function csvFields(line) {
  if (!line.includes('"')) return line.split(",");
  const fields = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quoted) {
      if (char !== '"') value += char;
      else if (line[index + 1] === '"') { value += '"'; index += 1; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ",") { fields.push(value); value = ""; }
    else value += char;
  }
  fields.push(value);
  return fields;
}

const number = (value) => Number(String(value).replace(",", "."));

/** Lines of a byte stream, without holding the file in memory. */
export async function* lines(chunks) {
  const decoder = new TextDecoder("utf-8");
  let rest = "";
  for await (const chunk of chunks) {
    const parts = (rest + decoder.decode(chunk, { stream: true })).split(/\r?\n/);
    rest = parts.pop();
    yield* parts;
  }
  if (rest + decoder.decode()) yield rest;
}

async function* records(chunks, required) {
  let header;
  for await (const line of lines(chunks)) {
    if (!line) continue;
    if (!header) {
      header = csvFields(line.replace(/^\ufeff/, "")).map(plain);
      for (const name of required) if (!header.includes(name)) throw new Error(`open data: column «${name}» is missing`);
      continue;
    }
    const fields = csvFields(line);
    yield (name) => fields[header.indexOf(name)];
  }
}

/** Quotes of the yearly open data, in the same shape as the bulletin. */
export async function* parseWholesale(chunks) {
  for await (const field of records(chunks, ["fecha", "mercado", "producto", "calidad", "unidad de comercializacion", "precio promedio"])) {
    const market = marketSlug(field("mercado"));
    if (!market) continue;
    const read = quote({
      product: field("producto"), variety: field("variedad tipo"), quality: field("calidad"), unit: field("unidad de comercializacion"), origin: field("origen"),
      volume: number(field("volumen")), min: number(field("precio minimo")), max: number(field("precio maximo")), avg: number(field("precio promedio")),
    });
    if (read) yield { ...read, market, date: field("fecha").slice(0, 10) };
  }
}

/** Weekly consumer prices of the Santiago region: «Papa|Asterix|Primera» sold at a street market or a supermarket. */
export async function* parseConsumer(chunks) {
  for await (const field of records(chunks, ["fecha termino", "id region", "tipo de punto monitoreo", "producto", "unidad", "precio promedio"])) {
    if (Number(field("id region")) !== 13) continue;
    const point = { "feria libre": "feria", supermercado: "supermercado" }[plain(field("tipo de punto monitoreo"))];
    const avg = number(field("precio promedio"));
    if (point && avg > 0) yield { point, week: field("fecha termino").slice(0, 10), item: tidy(field("producto")), unit: tidy(field("unidad")), avg };
  }
}

/**
 * Kilos in one unit of sale, or null when ODEPA does not say it exactly («atado 1,5 a 2 kilos», «caja 50 unidades»).
 * «$/kilo (en caja de 17 kilos)» is already a price per kilo.
 */
export function kilos(unit) {
  if (/^\$\/kilo\b/i.test(unit)) return 1;
  if (/\d\s*(?:a|-)\s*\d/.test(unit)) return null;
  const grams = unit.match(/(\d+)\s+\w+\s+(\d+)\s+gramos/i);
  if (grams) return (Number(grams[1]) * Number(grams[2])) / 1000;
  const found = [...unit.matchAll(/(\d+(?:[.,]\d+)?)\s*kilos?/gi)];
  return found.length === 1 ? number(found[0][1]) : null;
}
