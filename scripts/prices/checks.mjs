import { productByOdepa } from "./catalog.mjs";
import { median, seriesKey, toDay } from "./history.mjs";

/**
 * What a sheet of the bulletin has to pass before its prices enter. Measured over 2023-2026: how many prices a market
 * reports swings from day to day in every market except Lo Valledor, so only there a short sheet means a broken file.
 */
const MAX_AGE = 7;
const REFERENCE = "lo-valledor";
const SHORT = 0.45;
/** ODEPA files both under vegetables. */
const kindOf = (product) => (product.category === "fruta" && !["melon", "sandia"].includes(product.slug) ? "Frutas" : "Hortalizas");

function known(history, market, kind) {
  const days = new Map();
  for (const [slug, series] of history.products) {
    const product = history.catalog.get(slug);
    if (!product || kindOf(product) !== kind) continue;
    for (const [key, item] of series) {
      if (item.market !== market) continue;
      for (const [day, , , volume] of item.detail) {
        if (!days.has(day)) days.set(day, new Map());
        days.get(day).set(`${slug}|${key}`, `${item.prices[item.days.indexOf(day)]}|${volume}`);
      }
    }
  }
  return days;
}
const share = (mine, other) => {
  if (!other || mine.size < 10) return 0;
  let same = 0;
  for (const [key, value] of mine) if (other.get(key) === value) same += 1;
  return same / mine.size;
};

/** Why a sheet cannot be used, or null. `prices` are its combined quotes of products in the catalog. */
export function sheetProblem({ market, kind, date, prices }, history, today) {
  const day = toDay(date);
  if (day > today) return "tiene fecha futura";
  if (day < today - MAX_AGE) return null;
  const days = known(history, market, kind);
  const earlier = [...days.keys()].filter((seen) => seen < day).sort((a, b) => a - b);
  const mine = new Map(prices.map((price) => [`${productByOdepa.get(price.product).slug}|${seriesKey({ ...price, market })}`, `${price.avg}|${Math.round(price.volume)}`]));
  if (earlier.length && share(mine, days.get(earlier[earlier.length - 1])) >= 0.95) return "repite el día anterior";
  if (market === REFERENCE && earlier.length >= 5) {
    const usual = median(earlier.slice(-10).map((seen) => days.get(seen).size));
    if (mine.size < usual * SHORT) return `trae ${mine.size} precios y lo habitual son ${Math.round(usual)}`;
  }
  return null;
}
export const tooOld = (date, today) => toDay(date) < today - MAX_AGE;
