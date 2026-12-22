/**
 * History of wholesale prices: one series per product, market, variety, quality and unit of sale. Each keeps the daily
 * average since 2023 and, for the last weeks, the range and the volume. Days are counted from 1970 (UTC).
 */
export const DETAIL_DAYS = 45;
export const toDay = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
export const toIso = (day) => new Date(day * 86_400_000).toISOString().slice(0, 10);
export const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
};

/** The two sources write some names with different spacing, accents or case. */
const fold = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
export const seriesKey = ({ market, variety, quality, unit }) => [market, variety, quality, unit].map(fold).join("|");

/** @typedef {{ market: string, variety: string, quality: string, unit: string, days: number[], prices: number[], detail: [number, number, number, number][], held?: [number, number][] }} Series */

/** One price per series and day: origins of the same series are averaged by volume. */
export function combine(quotes) {
  const groups = new Map();
  for (const quote of quotes) {
    const key = `${fold(quote.product)}|${seriesKey(quote)}`;
    const group = groups.get(key);
    if (group) group.push(quote);
    else groups.set(key, [quote]);
  }
  return [...groups.values()].map((group) => {
    const volume = group.reduce((sum, quote) => sum + quote.volume, 0);
    const avg = volume > 0 ? group.reduce((sum, quote) => sum + quote.avg * quote.volume, 0) / volume : group.reduce((sum, quote) => sum + quote.avg, 0) / group.length;
    return { ...group[0], volume, avg: Math.round(avg), min: Math.min(...group.map((quote) => quote.min)), max: Math.max(...group.map((quote) => quote.max)) };
  });
}

/** Position of `day` in an ascending list, or of the first later one. */
function position(days, day) {
  let low = 0;
  let high = days.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (days[middle] < day) low = middle + 1;
    else high = middle;
  }
  return low;
}

/**
 * A price more than three times or under a third of what the series showed in its last five days is usually a typing
 * error. It waits, and enters once another day within a week confirms the new level. In 2023-2026, three out of four of
 * the prices that only doubled or halved turned out to be true.
 */
function plausible(series, at, day, price) {
  const recent = [];
  for (let index = at - 1; index >= 0 && recent.length < 5 && series.days[index] >= day - 14; index -= 1) recent.push(series.prices[index]);
  if (recent.length < 3) return true;
  const ratio = price / median(recent);
  if (ratio <= 3 && ratio >= 1 / 3) return true;
  return (series.held ?? []).some(([held, value]) => held < day && day - held <= 7 && price / value < 1.3 && price / value > 0.77);
}

/** Writes one combined price. Returns false when the price was held. */
export function record(product, quote) {
  const key = seriesKey(quote);
  let series = product.get(key);
  if (!series) {
    series = { market: quote.market, variety: quote.variety, quality: quote.quality, unit: quote.unit, days: [], prices: [], detail: [] };
    product.set(key, series);
  }
  const day = toDay(quote.date);
  const at = position(series.days, day);
  if (!plausible(series, at, day, quote.avg)) {
    series.held = [...(series.held ?? []).filter(([held]) => held !== day && day - held < 30), [day, quote.avg]];
    return false;
  }
  const known = series.days[at] === day ? 1 : 0;
  series.days.splice(at, known, day);
  series.prices.splice(at, known, quote.avg);
  const detail = series.detail.filter(([seen]) => seen !== day);
  detail.push([day, quote.min, quote.max, Math.round(quote.volume)]);
  series.detail = detail.sort((a, b) => a[0] - b[0]).filter(([seen]) => seen > detail[detail.length - 1][0] - DETAIL_DAYS);
  if (series.held) {
    series.held = series.held.filter(([held]) => held !== day && day - held < 30);
    if (!series.held.length) delete series.held;
  }
  return true;
}

/** Latest week of every item in the street markets and supermarkets of Santiago: the median of the places visited. */
export async function consumerSnapshot(rows) {
  const items = {};
  for await (const { point, week, item, unit, avg } of rows) {
    const entry = (items[`${item}~${unit}`] ??= {});
    const seen = entry[point];
    if (!seen || week > seen.week) entry[point] = { week, prices: [avg] };
    else if (week === seen.week) seen.prices.push(avg);
  }
  for (const entry of Object.values(items)) for (const [point, { week, prices }] of Object.entries(entry)) entry[point] = { week, price: Math.round(median(prices)), places: prices.length };
  return { items };
}
