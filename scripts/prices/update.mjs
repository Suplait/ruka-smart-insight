/**
 * Keeps /precios-mayoristas up to date on the server.
 *
 *   node scripts/prices/update.mjs --store <folder> [--frame <file>]            today's bulletin, if there is a new one
 *   node scripts/prices/update.mjs --store <folder> --seed                      first time: ODEPA's history since 2023
 *   node scripts/prices/update.mjs --store <folder> --render                    same prices, pages of this version of the site
 *   node scripts/prices/update.mjs --store <folder> --bulletin <address>        a day that was missed (can repeat)
 *   node scripts/prices/update.mjs --store <folder> --week                      ODEPA's corrections and consumer prices
 *
 * It can run again at any time: what has been read is not read twice. When something fails, the pages on show stay as
 * they are and estado.json says what happened. docs/precios-mayoristas.md explains how it is installed.
 */
import { existsSync, realpathSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { productByOdepa } from "./catalog.mjs";
import { sheetProblem, tooOld } from "./checks.mjs";
import { combine, consumerSnapshot, toDay } from "./history.mjs";
import { parseConsumer, parseWholesale } from "./odepa.mjs";
import { CONSUMER_DATA, WHOLESALE_DATA, bulletinAddress, downloadBulletin, yearlyFile } from "./odepa-files.mjs";
import { drawable, renderSection } from "./render.mjs";
import { FIRST_YEAR, History, publish, writeWhole } from "./store.mjs";

/** Corrections older than this no longer change a page. */
const CORRECTED_DAYS = 120;
/** ODEPA's corrections are read every Friday night. */
const WEEK_DAYS = 7;
const TOO_OLD = "tiene más de una semana, la recupera --week";
const santiago = (at) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at).map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
};

const inCatalog = (quotes) => quotes.filter(({ product }) => productByOdepa.has(product));

/** Prices of one year of open data, by day and market, so they enter in order. */
async function readYear(year, today, since = "") {
  const stream = await yearlyFile(WHOLESALE_DATA, year);
  if (!stream) {
    // Only in January can the file of the new year be missing. Any other time ODEPA changed something.
    if (today < `${year}-02`) return [];
    throw new Error(`ODEPA no entrega el archivo de ${year}`);
  }
  const days = new Map();
  for await (const quote of parseWholesale(stream)) {
    if (quote.date < since || !productByOdepa.has(quote.product)) continue;
    if (!days.has(quote.date)) days.set(quote.date, new Map());
    const byMarket = days.get(quote.date);
    if (!byMarket.has(quote.market)) byMarket.set(quote.market, []);
    byMarket.get(quote.market).push(quote);
  }
  return [...days].sort(([a], [b]) => (a < b ? -1 : 1));
}

async function readConsumer(history, today) {
  const year = Number(today.slice(0, 4));
  // The file of a new year starts empty: the last weeks are still in the one before.
  const years = today.slice(5) < "02-15" ? [year - 1, year] : [year];
  const rows = async function* () {
    for (const each of years) {
      const stream = await yearlyFile(CONSUMER_DATA, each);
      if (stream) yield* parseConsumer(stream);
    }
  };
  const snapshot = await consumerSnapshot(rows());
  if (Object.keys(snapshot.items).length < 50) throw new Error("El archivo de precios al consumidor llegó casi vacío");
  history.consumer = snapshot;
}

/** Starts from ODEPA's files alone. `history` was opened empty; done again, it remembers which pages are public. */
export async function seed(history, today) {
  history.state = { pages: history.state?.pages ?? {}, bulletin: null, week: null };
  for (let year = FIRST_YEAR; year <= Number(today.slice(0, 4)); year += 1) {
    const days = await readYear(year, today);
    for (const [, byMarket] of days) for (const quotes of byMarket.values()) history.add(quotes);
    console.log(`${year}: ${days.length} días`);
  }
  await readConsumer(history, today);
  history.state.week = today;
}

/**
 * ODEPA corrects past days in its open data. A corrected day replaces ours unless it lost many of the prices we have,
 * which means the file is incomplete for that day.
 */
export async function week(history, today) {
  const since = new Date(Date.parse(today) - CORRECTED_DAYS * 86_400_000).toISOString().slice(0, 10);
  for (let year = Number(since.slice(0, 4)); year <= Number(today.slice(0, 4)); year += 1) {
    for (const [date, byMarket] of await readYear(year, today, since)) for (const [market, quotes] of byMarket) {
      if (date > today || combine(quotes).length < history.count(market, date) * 0.6) continue;
      history.drop(market, date);
      history.add(quotes);
    }
  }
  await readConsumer(history, today);
  history.state.week = today;
}

/**
 * Enters the sheets of a bulletin that pass the checks. Returns the notes about the ones that did not. An old sheet is
 * normal in the bulletin of the day; when somebody asked for that bulletin (`asked`), it is worth saying.
 */
export function readSheets(history, { sheets, unknown }, today, { asked = false } = {}) {
  const notes = unknown.map((name) => `Hoja desconocida: ${name}`);
  for (const { market, kind, date, quotes } of sheets) {
    const prices = combine(inCatalog(quotes).map((quote) => ({ ...quote, market, date })));
    if (!prices.length) continue;
    if (tooOld(date, toDay(today))) {
      if (asked) notes.push(`${kind} de ${market} (${date}): ${TOO_OLD}`);
      continue;
    }
    const problem = sheetProblem({ market, kind, date, prices }, history, toDay(today));
    if (problem) notes.push(`${kind} de ${market} (${date}): ${problem}`);
    else history.add(inCatalog(quotes).map((quote) => ({ ...quote, market, date })));
  }
  return notes;
}

/** What somebody should look at, or null. One place for it: a later run without news must not clear a failure. */
export function pending({ notes, week: read, pages }, today) {
  const late = read && toDay(today) - toDay(read) > WEEK_DAYS ? [`La lectura semanal no termina desde el ${read}`] : [];
  const gone = Object.keys(pages ?? {}).filter((page) => !drawable(page));
  return [...(notes ?? []), ...late, ...(gone.length ? [`Esta versión del sitio no tiene páginas ya publicadas: ${gone.join(", ")}`] : [])].join(". ") || null;
}

async function main() {
  const { values } = parseArgs({ options: { store: { type: "string" }, frame: { type: "string" }, seed: { type: "boolean" }, render: { type: "boolean" }, week: { type: "boolean" }, bulletin: { type: "string", multiple: true }, now: { type: "string" } } });
  if (!values.store) throw new Error("Falta --store: la carpeta de los precios en el servidor");
  const root = path.resolve(values.store);
  const now = values.now ? new Date(values.now) : new Date();
  const { date: today } = santiago(now);
  const statusFile = path.join(root, "publicado/html/estado.json");
  let notes = [];
  try {
    const frame = JSON.parse(await readFile(values.frame ?? fileURLToPath(new URL("../../.prices-frame.json", import.meta.url)), "utf8"));
    const history = await History.open(root, { empty: values.seed });
    if (!history.state && !values.seed) throw new Error("Todavía no hay precios guardados: corre primero --seed");
    let changed = true;
    if (values.seed) await seed(history, today);
    else if (values.week) await week(history, today);
    for (const address of values.bulletin ?? []) notes.push(...readSheets(history, await downloadBulletin(address), today, { asked: true }));
    if (!values.render && !values.week && !values.bulletin) {
      const address = await bulletinAddress();
      if (address === history.state.bulletin && !values.seed) changed = false;
      else {
        notes = readSheets(history, await downloadBulletin(address), today);
        history.state.bulletin = address;
      }
    }
    if (changed) {
      history.state.notes = values.render || values.week ? (history.state.notes ?? []).filter((note) => !(values.week && note.endsWith(TOO_OLD))) : notes;
      const status = { revisado: now.toISOString(), problema: pending(history.state, today) };
      const { files, model } = await renderSection({ history, frame, today, status });
      // In this order: if the pages cannot be written, the next run reads the same bulletin again.
      await publish(root, now.toISOString().replace(/[:.]/g, "-"), files);
      await history.save();
      console.log(`${model.items.length} productos y ${model.lastDays.size} mercados al ${model.latest}${history.state.notes.length ? `. Avisos: ${history.state.notes.join(". ")}` : ""}`);
    } else {
      const status = JSON.parse(await readFile(statusFile, "utf8"));
      await writeWhole(statusFile, `${JSON.stringify({ ...status, revisado: now.toISOString(), problema: pending(history.state, today) })}\n`);
    }
  } catch (error) {
    if (existsSync(statusFile)) {
      const status = JSON.parse(await readFile(statusFile, "utf8"));
      await writeWhole(statusFile, `${JSON.stringify({ ...status, problema: "La última actualización falló. El detalle está en el registro del servidor" })}\n`);
    }
    throw error;
  }
}

// The server calls it through the link to the current release.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
