import { markets, marketBySlug, products, productByOdepa } from "./catalog.mjs";
import { median, toDay, toIso } from "./history.mjs";
import { PLAIN_VARIETY, kilos } from "./odepa.mjs";
import { MONTHS, qualityName } from "./words.mjs";

/**
 * Everything the pages say about a price, computed in one place. One rule runs through it: a change, a verdict or a
 * «más barato» only compares the same variety, grade and unit of sale. Without enough history the answer is null and
 * the page says so.
 */
export const RULES = {
  /** With an older price the page only says when it was: no change and no verdict. */
  fresh: 7,
  /**
   * The reference waits this long for its own market before moving to the next one, so the chart does not jump every
   * day. It is also how old a price can be on a page that says «hoy».
   */
  patience: 3,
  /** Working window for comparing markets among themselves. */
  sameWeek: 7,
  /** «En lo normal» is within 10% of what the same dates cost before. */
  normal: 0.1,
  stable: { days: 200, of: 243, markets: 3 },
  seasonal: { days: 25, markets: 3, marketDays: 10 },
};

const FIRST = /^(1a|primera)\b/i;
export const isFirst = (quality) => FIRST.test(quality);
/** New crop first: it is the one that starts a season. */
const stateOrder = (quality) => ["nueva(o)", "cosecha", "guarda"].findIndex((state) => quality.toLowerCase().includes(state));

const COUNTED = [
  [/^\$\/(?:unidad)\b/, () => ["unidad", 1]],
  [/^\$\/cien unidades/, () => ["unidad", 100]],
  [/^\$\/\S+ (\d+) unidades/, (size) => ["unidad", size]],
  [/^\$\/\S+ (\d+) atados/, (size) => ["atado", size]],
  [/^\$\/media docena de (atados|matas)/, (_, name) => [name.slice(0, -1), 6]],
  [/^\$\/docena de (atados|matas|paquetes)/, (_, name) => [name.slice(0, -1), 12]],
  [/^\$\/(atado|paquete)$/, (_, name) => [name, 1]],
];
/** What one unit of sale holds, only when ODEPA says it exactly: kilos, or pieces sold by count. */
export function measure(unit) {
  const weight = kilos(unit);
  if (weight) return { kind: "kilo", size: weight };
  for (const [pattern, read] of COUNTED) {
    const found = unit.match(pattern);
    if (!found) continue;
    const [kind, size] = read(Number(found[1]), found[1]);
    return { kind, size };
  }
  return null;
}

const last = (list) => list[list.length - 1];
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const priceAt = (series, day) => {
  const at = series.days.indexOf(day);
  return at < 0 ? null : series.prices[at];
};
const between = (series, from, to) => {
  const found = [];
  for (let index = series.days.length - 1; index >= 0 && series.days[index] >= from; index -= 1) if (series.days[index] <= to) found.push([series.days[index], series.prices[index]]);
  return found.reverse();
};
/** The price nearest to `day` within `slack` days. */
const near = (series, day, slack) => between(series, day - slack, day + slack).sort((a, b) => Math.abs(a[0] - day) - Math.abs(b[0] - day))[0] ?? null;
/** Same date of an earlier year, kept on the same weekday. */
const yearsAgo = (day, years) => day - Math.round((365.25 * years) / 7) * 7;

function change(series, price, day, back, slack) {
  const before = near(series, day - back, slack);
  return before && { ratio: price / before[1] - 1, price: before[1], date: toIso(before[0]) };
}

/** Same series, same weeks of earlier years. The year is counted back from today: 364 days before 31 December is 1 January. */
function earlierYears(series, day) {
  const now = Number(toIso(day).slice(0, 4));
  const years = [];
  for (let back = 1; back <= 3; back += 1) {
    const prices = between(series, yearsAgo(day, back) - 14, yearsAgo(day, back) + 14).map(([, price]) => price);
    if (prices.length >= 4) years.push({ year: now - back, price: median(prices) });
  }
  return years;
}

/** What the same weeks used to cost: the middle of three years, each one read by its own middle price. */
function usual(series, day, years = earlierYears(series, day)) {
  if (years.length < 2) return null;
  const prices = years.map((year) => year.price);
  return { price: median(prices), low: Math.min(...prices), high: Math.max(...prices), years: years.map(({ year }) => year).reverse() };
}

/** What a price means today: against last week, last year and the same dates of earlier years. */
export function readPrice(series, day) {
  const price = priceAt(series, day);
  const detail = series.detail.find(([seen]) => seen === day);
  // The same weeks for both: with two different windows, last year could fall outside the range of the page.
  const years = earlierYears(series, day);
  const lastYear = years.find(({ year }) => year === Number(toIso(day).slice(0, 4)) - 1);
  const normal = usual(series, day, years);
  // Rounded: 110 / 100 - 1 is a hair over 0.1, and «más de un 10%» has to mean it.
  const ratio = normal && Math.round((price / normal.price - 1) * 1e6) / 1e6;
  return {
    price,
    min: detail?.[1] ?? price,
    max: detail?.[2] ?? price,
    volume: detail?.[3] ?? 0,
    date: toIso(day),
    day,
    week: change(series, price, day, 7, 2),
    year: lastYear ? { ratio: price / lastYear.price - 1, price: Math.round(lastYear.price), year: lastYear.year } : null,
    normal: normal ? { price: Math.round(normal.price), low: Math.round(normal.low), high: Math.round(normal.high), ratio, years: normal.years, verdict: ratio > RULES.normal ? "caro" : ratio < -RULES.normal ? "barato" : "normal" } : null,
  };
}

/** Series of one line (variety and unit in a market): the first grades it goes through during the year. */
const lineSeries = (all, line) => all.filter((series) => series.market === line.market && series.variety === line.variety && series.unit === line.unit && (line.quality ? series.quality === line.quality : isFirst(series.quality) && !/lavada|semill/i.test(series.quality)));

/**
 * The reference of a product today. Lines are tried in their fixed order: the first with a price from the last days of
 * its market, then the freshest one of the week, then the last price known (out of season). A market that stopped
 * reporting does not hold the reference: the week counts from the last day of any market.
 */
export function pickReference(product, all, lastDays) {
  const options = product.lines.map((line) => {
    const series = lineSeries(all, line).filter((item) => item.days.length);
    if (!series.length) return null;
    const day = Math.max(...series.map((item) => last(item.days)));
    const today = series.filter((item) => last(item.days) === day);
    // When two grades meet on one day, the one that has been trading more lately leads.
    const weight = (item) => between(item, day - 14, day).length;
    today.sort((a, b) => weight(b) - weight(a) || stateOrder(a.quality) - stateOrder(b.quality));
    return { line, series: today[0], siblings: series.filter((item) => item !== today[0]), day, behind: (lastDays.get(line.market) ?? day) - day };
  }).filter(Boolean);
  if (!options.length) return null;
  const latest = Math.max(...lastDays.values());
  const recent = options.filter(({ day }) => latest - day <= RULES.fresh);
  const current = recent.find(({ behind }) => behind <= RULES.patience) ?? [...recent].sort((a, b) => a.behind - b.behind)[0] ?? [...options].sort((a, b) => b.day - a.day)[0];
  return { ...current, fresh: recent.length > 0, today: latest - current.day <= RULES.patience };
}

/** One price per day of a line. The reference grade counts first; the days without it take the sibling with most volume. */
function lineDays(reference) {
  const days = new Map();
  for (const series of [...reference.siblings].sort((a, b) => a.days.length - b.days.length)) series.days.forEach((day, index) => days.set(day, [series.prices[index], series.quality]));
  reference.series.days.forEach((day, index) => days.set(day, [reference.series.prices[index], reference.series.quality]));
  return [...days].sort((a, b) => a[0] - b[0]).map(([day, [price, quality]]) => ({ day, price, quality }));
}

/**
 * Prices of the last year and, behind them, the same weeks of the three years before: the cheapest year, the dearest and
 * what was usual. The last weeks read the grade of today, as the text of the page does; before its season, all of them.
 */
function chartData(days, day, product, series) {
  const start = day - 364;
  const inYear = days.filter((point) => point.day >= start && point.day <= day);
  const line = { days: days.map((point) => point.day), prices: days.map((point) => point.price) };
  const band = [];
  // Backwards, to change of grade once at most: going back and forth would draw jumps that no price made.
  let own = series;
  for (let week = day; week >= start; week -= 7) {
    if (own !== line && !usual(own, week)) own = line;
    const before = usual(own, week);
    if (before) band.unshift([week, Math.round(before.low), Math.round(before.high), Math.round(before.price)]);
  }
  const weeks = new Map();
  for (const point of days) {
    const week = Math.floor((point.day + 3) / 7) * 7 - 3;
    weeks.set(week, [...(weeks.get(week) ?? []), point.price]);
  }
  const names = [...new Set(inYear.map((point) => point.quality))];
  return {
    start, end: day,
    year: inYear.map((point) => [point.day, point.price, names.indexOf(point.quality)]),
    qualities: names.map((quality) => qualityName(quality, product)),
    band: band.length >= 12 ? band : [],
    all: [...weeks].filter(([week]) => week <= day).map(([week, prices]) => [week, Math.round(median(prices))]),
  };
}

/**
 * Months in which the product is usually cheaper or dearer, against the median of its own year. `steady` is the share
 * of years that went the same way: one strange year moves an average, not a custom.
 */
function calendar(days, day) {
  const years = new Map();
  const lastYear = Number(toIso(day).slice(0, 4));
  for (const { day: seen, price } of days) {
    const [year, month] = toIso(seen).split("-").map(Number);
    if (year === lastYear && toIso(day).slice(5, 7) !== "12") continue;
    if (!years.has(year)) years.set(year, Array.from({ length: 12 }, () => []));
    years.get(year)[month - 1].push(price);
  }
  const usable = [...years].filter(([, months]) => months.filter((prices) => prices.length >= 3).length >= 10);
  if (usable.length < 3) return null;
  const months = MONTHS.map((name, month) => {
    const ratios = usable.filter(([, all]) => all[month].length >= 3).map(([, all]) => median(all[month]) / median(all.filter((prices) => prices.length >= 3).map((prices) => median(prices))) - 1);
    if (ratios.length < 3) return { name, ratio: null, steady: 0 };
    const ratio = mean(ratios);
    return { name, ratio, steady: ratios.filter((each) => each * ratio > 0).length / ratios.length };
  });
  if (months.filter(({ ratio }) => ratio !== null).length < 10) return null;
  return { months, years: usable.map(([year]) => year) };
}

/** For seasonal products: the months in which at least three markets have informed prices. */
function season(all, day) {
  const seen = new Map();
  for (const series of all) for (const at of series.days) {
    const key = toIso(at).slice(0, 7);
    if (!seen.has(key)) seen.set(key, new Map());
    const byMarket = seen.get(key);
    if (!byMarket.has(series.market)) byMarket.set(series.market, new Set());
    byMarket.get(series.market).add(at);
  }
  const thisMonth = toIso(day).slice(0, 7);
  const active = MONTHS.map((_, month) => {
    let hits = 0;
    let years = 0;
    for (let year = 2023; year <= Number(thisMonth.slice(0, 4)); year += 1) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}`;
      if (key > thisMonth) continue;
      years += 1;
      if ([...(seen.get(key)?.values() ?? [])].filter((days) => days.size >= 5).length >= 3) hits += 1;
    }
    return years > 0 && hits / years >= 0.6;
  });
  return active;
}

/** The nearest thing each market sold this week to the reference, and how alike it is. */
function acrossMarkets(all, reference, lastDays) {
  const own = measure(reference.series.unit);
  const latest = Math.max(...lastDays.values());
  const rows = [];
  for (const { slug } of markets) {
    const options = all.filter((series) => series.market === slug && series.days.length && last(series.days) >= latest - RULES.sameWeek && isFirst(series.quality)).map((series) => {
      const size = measure(series.unit);
      const same = series.variety === reference.series.variety && series.quality === reference.series.quality;
      const match = same && series.unit === reference.series.unit ? "igual" : same && size && own && size.kind === own.kind ? "formato" : series.variety === reference.series.variety ? "calidad" : "variedad";
      return { series, size, match, day: last(series.days) };
    }).filter(({ size, match }) => match === "igual" || (size && own && size.kind === own.kind));
    if (!options.length) continue;
    const rank = ["igual", "formato", "calidad", "variedad"];
    options.sort((a, b) => rank.indexOf(a.match) - rank.indexOf(b.match) || b.day - a.day || b.series.days.length - a.series.days.length);
    const [{ series, size, match, day }] = options;
    const price = priceAt(series, day);
    rows.push({ market: slug, variety: series.variety, quality: series.quality, unit: series.unit, price, each: size ? price / size.size : null, kind: size?.kind ?? null, match, date: toIso(day) });
  }
  // At the same price nobody has to travel: the market of the page goes first, then the newest price.
  const home = ({ market }) => Number(market === reference.series.market);
  return rows.sort((a, b) => (a.each ?? a.price) - (b.each ?? b.price) || home(b) - home(a) || b.date.localeCompare(a.date));
}

const grade = (quality) => (/^(extra|super)/i.test(quality) ? 0 : /^especial/i.test(quality) ? 1 : isFirst(quality) ? 2 : /^(2a|segunda)/i.test(quality) ? 4 : /^(3a|tercera)/i.test(quality) ? 5 : 3);
/** All a market reported of a product on its last day (or, if it skipped that one, the days before). */
export function marketRows(all, market, lastDay, slack = 0) {
  return all.filter((series) => series.market === market && series.days.length && last(series.days) >= lastDay - slack).map((series) => {
    const day = last(series.days);
    const size = measure(series.unit);
    const reading = readPrice(series, day);
    return { variety: series.variety, quality: series.quality, unit: series.unit, ...reading, each: size ? reading.price / size.size : null, kind: size?.kind ?? null };
  }).sort((a, b) => grade(a.quality) - grade(b.quality) || b.volume - a.volume || a.price - b.price);
}

/** Street market and supermarket of Santiago against a wholesale price of Santiago, for the same variety when ODEPA follows it. */
function shelf(product, reference, consumer, day) {
  const own = measure(reference.series.unit);
  if (!own || !consumer || marketBySlug.get(reference.series.market).city !== "Santiago") return null;
  const kind = product.piece && own.kind !== "kilo" ? product.piece : own.kind;
  if (!["kilo", "unidad"].includes(kind)) return null;
  const items = Object.entries(consumer.items).filter(([key]) => {
    const [name, , rest] = key.split("|");
    return name === product.odepa && rest.split("~")[1] === `$/${kind}` && isFirst(rest);
  }).map(([key, points]) => {
    const [, variety, rest] = key.split("|");
    return { variety, quality: rest.split("~")[0], points };
  });
  if (!items.length) return null;
  const variety = reference.series.variety;
  const sameVariety = items.filter((item) => item.variety === variety);
  const read = (point) => {
    const pool = (sameVariety.length ? sameVariety : items).filter((item) => item.points[point] && day - toDay(item.points[point].week) <= 21);
    const exact = pool.find((item) => item.quality === reference.series.quality) ?? [...pool].sort((a, b) => b.points[point].places - a.points[point].places || (b.points[point].week > a.points[point].week ? 1 : -1))[0];
    return exact && { price: exact.points[point].price, places: exact.points[point].places, week: exact.points[point].week, variety: exact.variety, quality: exact.quality };
  };
  // Only the newest week: two prices of different weeks cannot be compared with one wholesale price.
  const newest = [read("feria")?.week ?? "", read("supermercado")?.week ?? ""].sort()[1];
  const [feria, supermercado] = ["feria", "supermercado"].map(read).map((point) => (point?.week === newest ? point : null));
  if (!feria && !supermercado) return null;
  // Those two are a whole week, some days old: the wholesale price has to be of that same week.
  const week = toDay((supermercado ?? feria).week);
  const same = between(reference.series, week - 6, week).map(([, price]) => price);
  const wholesale = same.length ? { price: median(same) / own.size, week: toIso(week) } : { price: priceAt(reference.series, reference.day) / own.size, week: null };
  return { kind, wholesale, feria, supermercado, sameVariety: sameVariety.length > 0 || variety === PLAIN_VARIETY };
}

/** Whether a product has enough recent data to deserve a page, and of which kind. */
export function publishable(all, calendarDays) {
  const year = new Set(calendarDays.slice(-RULES.stable.of));
  const week = new Set(calendarDays.slice(-5));
  const days = new Set();
  const byMarket = new Map();
  const thisWeek = new Set();
  for (const series of all) for (let index = series.days.length - 1; index >= 0 && series.days[index] >= calendarDays[Math.max(0, calendarDays.length - RULES.stable.of)]; index -= 1) {
    const day = series.days[index];
    if (!year.has(day)) continue;
    days.add(day);
    byMarket.set(series.market, (byMarket.get(series.market) ?? new Set()).add(day));
    if (week.has(day)) thisWeek.add(series.market);
  }
  const known = [...byMarket.values()].filter((seen) => seen.size >= RULES.seasonal.marketDays).length;
  if (thisWeek.size >= RULES.stable.markets && days.size >= RULES.stable.days) return "estable";
  if (thisWeek.size >= RULES.seasonal.markets && days.size >= RULES.seasonal.days && known >= RULES.seasonal.markets) return "temporada";
  return null;
}

/**
 * The whole section from the history. `load(odepa)` returns the series of one product, so only one is in memory.
 * `published` are the slugs that already have a page: a page never disappears when the season ends.
 */
export async function buildModel({ load, consumer, lastDays, calendarDays, published = [] }) {
  const known = new Set(published);
  const latest = Math.max(...lastDays.values());
  const items = [];
  const marketTables = new Map(markets.map(({ slug }) => [slug, []]));
  for (const product of products) {
    const all = (await load(product.slug)) ?? [];
    for (const { slug } of markets) {
      const lastDay = lastDays.get(slug);
      const rows = lastDay ? marketRows(all, slug, lastDay) : [];
      if (rows.length) marketTables.get(slug).push({ product, rows });
    }
    const kind = publishable(all, calendarDays);
    if (!kind && !known.has(product.slug)) continue;
    const reference = pickReference(product, all, lastDays);
    if (!reference) continue;
    const { series, day, fresh, today } = reference;
    const days = lineDays(reference);
    const size = measure(series.unit);
    const reading = readPrice(series, day);
    // «Está cara para la fecha» about a price of another season would be false.
    if (!fresh) Object.assign(reading, { week: null, year: null, normal: null });
    const lastYear = days.filter((point) => point.day > day - 365 && point.day <= day);
    const ordered = [...lastYear].sort((a, b) => a.price - b.price);
    items.push({
      product, kind: kind ?? "fuera de temporada", fresh, today, latest: toIso(latest),
      market: series.market, variety: series.variety, quality: series.quality, unit: series.unit, size,
      ...reading,
      each: size ? reading.price / size.size : null,
      seen: lastYear.length,
      low: ordered[0] && { price: ordered[0].price, date: toIso(ordered[0].day) },
      high: last(ordered) && { price: last(ordered).price, date: toIso(last(ordered).day) },
      days: days.filter((point) => point.day <= day),
      chart: chartData(days, day, product, series),
      calendar: calendar(days, day),
      season: season(all, last(calendarDays)),
      markets: acrossMarkets(all, reference, lastDays),
      rows: fresh ? marketRows(all, series.market, lastDays.get(series.market) ?? day, day === lastDays.get(series.market) ? 0 : RULES.fresh) : [],
      shelf: fresh ? shelf(product, reference, consumer, day) : null,
    });
  }
  return { items, marketTables, lastDays, latest: toIso(latest), byName: productByOdepa, marketBySlug };
}
