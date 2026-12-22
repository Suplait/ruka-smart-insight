/**
 * An invented history for tests: every product of the catalog in its first market and two more, five days a week since
 * 2023. Usage: node scripts/prices/fixture.mjs <store folder>
 */
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { products } from "./catalog.mjs";
import { DETAIL_DAYS, seriesKey, toDay } from "./history.mjs";
import { History } from "./store.mjs";

const MARKETS = ["lo-valledor", "vega-central-mapocho", "talca", "la-calera"];

export async function fillStore(folder, last = "2026-12-22") {
  const history = await History.open(folder);
  const end = toDay(last);
  products.forEach((product, index) => {
    const [line] = product.lines;
    const base = 4000 + index * 350;
    for (const [place, market] of [line.market, ...MARKETS.filter((slug) => slug !== line.market)].slice(0, 3).entries()) {
      const series = { market, variety: line.variety, quality: line.quality ?? "Primera", unit: line.unit, days: [], prices: [], detail: [] };
      for (let day = toDay("2023-01-02"); day <= end; day += 1) {
        if ([2, 3].includes(day % 7)) continue;
        const price = Math.round(base * (1 + place * 0.08) * (1 + 0.3 * Math.sin((day / 365.25) * 2 * Math.PI)) + (day % 5) * 10);
        series.days.push(day);
        series.prices.push(price);
        if (day > end - DETAIL_DAYS) series.detail.push([day, price - 200, price + 200, 100 + (day % 30)]);
      }
      history.products.get(product.slug).set(seriesKey(series), series);
    }
    history.changed.add(product.slug);
  });
  history.consumer = { items: { "Papa|Asterix|Primera~$/kilo": { feria: { week: "2026-12-18", price: 1000, places: 8 }, supermercado: { week: "2026-12-18", price: 2100, places: 12 } } } };
  history.state = { pages: {}, bulletin: null, week: null };
  await history.save();
  return history;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) await fillStore(process.argv[2], new Date().toISOString().slice(0, 10));
