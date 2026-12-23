import { mkdir, readFile, readdir, rename, rm, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { productByOdepa, productBySlug } from "./catalog.mjs";
import { combine, record, seriesKey, toDay } from "./history.mjs";

/**
 * Files of the section on the server, outside of any release so a new version of the site does not lose them:
 *   datos/productos/<slug>.json   prices of a product since 2023
 *   datos/consumo.json            last week of street markets and supermarkets
 *   datos/estado.json             what has been read and published
 *   versiones/<id>/{html,md,csv}  complete pages; «publicado» points to the one on show
 */
export const FIRST_YEAR = 2023;
const KEPT = 3;

/** Written beside and renamed: a cut in the middle leaves the previous file. */
export async function writeWhole(file, content) {
  const next = `${file}.nuevo`;
  await writeFile(next, content);
  await rename(next, file);
}
const readJson = async (file, missing) => {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return missing;
    throw error;
  }
};

export class History {
  constructor(root) {
    this.root = root;
    this.catalog = productBySlug;
    /** slug → (series key → series) */
    this.products = new Map();
    this.changed = new Set();
  }

  /** `empty` starts the prices again and only remembers which pages are public: it also opens over damaged files. */
  static async open(root, { empty = false } = {}) {
    const history = new History(root);
    await mkdir(path.join(root, "datos/productos"), { recursive: true });
    for (const slug of productBySlug.keys()) {
      if (empty) {
        history.products.set(slug, new Map());
        history.changed.add(slug);
        continue;
      }
      const series = await readJson(path.join(root, "datos/productos", `${slug}.json`), []);
      history.products.set(slug, new Map(series.map((item) => [seriesKey(item), item])));
    }
    history.consumer = empty ? { items: {} } : await readJson(path.join(root, "datos/consumo.json"), { items: {} });
    history.state = await readJson(path.join(root, "datos/estado.json"), null);
    return history;
  }

  /** Prices of one market and day, already checked. Returns how many wait for a second day to confirm them. */
  add(quotes) {
    let held = 0;
    for (const quote of combine(quotes.filter(({ product }) => productByOdepa.has(product)))) {
      const { slug } = productByOdepa.get(quote.product);
      if (!record(this.products.get(slug), quote)) held += 1;
      this.changed.add(slug);
    }
    return held;
  }

  count(market, date) {
    const day = toDay(date);
    let total = 0;
    for (const series of this.products.values()) for (const item of series.values()) if (item.market === market && item.days.includes(day)) total += 1;
    return total;
  }

  /** Forgets a day of a market, before writing its corrected version. */
  drop(market, date) {
    const day = toDay(date);
    for (const [slug, series] of this.products) for (const item of series.values()) {
      const at = item.market === market ? item.days.indexOf(day) : -1;
      if (at < 0) continue;
      item.days.splice(at, 1);
      item.prices.splice(at, 1);
      item.detail = item.detail.filter(([seen]) => seen !== day);
      this.changed.add(slug);
    }
  }

  /** Last day of each market and every day with prices, straight from the data. */
  days() {
    const last = new Map();
    const all = new Set();
    for (const series of this.products.values()) for (const { market, days } of series.values()) {
      if (!days.length) continue;
      last.set(market, Math.max(last.get(market) ?? 0, days[days.length - 1]));
      for (const day of days) all.add(day);
    }
    return { lastDays: last, calendarDays: [...all].sort((a, b) => a - b) };
  }

  series(slug) {
    return [...(this.products.get(slug)?.values() ?? [])].filter(({ days }) => days.length);
  }

  async save() {
    for (const slug of this.changed) await writeWhole(path.join(this.root, "datos/productos", `${slug}.json`), JSON.stringify([...this.products.get(slug).values()]));
    this.changed.clear();
    await writeWhole(path.join(this.root, "datos/consumo.json"), JSON.stringify(this.consumer));
    await writeWhole(path.join(this.root, "datos/estado.json"), JSON.stringify(this.state));
  }
}

/** Puts a complete set of pages on show in one step. */
export async function publish(root, id, files) {
  const folder = path.join(root, "versiones", id);
  await rm(folder, { recursive: true, force: true });
  try {
    for (const [name, content] of files) {
      const file = path.join(folder, name);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, content);
    }
  } catch (error) {
    // Half a version is of no use, and on a full disk it takes the space the next attempt needs.
    await rm(folder, { recursive: true, force: true });
    throw error;
  }
  const next = path.join(root, ".publicado");
  await rm(next, { force: true });
  await symlink(path.join("versiones", id), next);
  await rename(next, path.join(root, "publicado"));
  const versions = (await readdir(path.join(root, "versiones"))).sort();
  for (const old of versions.slice(0, -KEPT)) if (old !== id) await rm(path.join(root, "versiones", old), { recursive: true, force: true });
}
