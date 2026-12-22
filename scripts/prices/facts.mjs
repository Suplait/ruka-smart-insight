import { marketBySlug } from "./catalog.mjs";
import { capital, dayAndMonth, fullDate, grammar, isPlural, list, longDay, percent, pesos, qualityName, saleOf, specName, unitName, unitWithArticle, varietyName } from "./words.mjs";

/** The sentences of a price. The page, its Markdown copy and the structured data all read them from here. */
export const SECTION = "/precios-mayoristas";
export const ORIGIN = "https://www.ruka.ai";
export const IVA = 1.19;

export const KINDS = {
  kilo: { the: "el kilo", per: "por kilo", one: "kilo", many: "kilos", howMany: "Cuántos kilos" },
  unidad: { the: "la unidad", per: "por unidad", one: "unidad", many: "unidades", howMany: "Cuántas unidades" },
  atado: { the: "el atado", per: "por atado", one: "atado", many: "atados", howMany: "Cuántos atados" },
  mata: { the: "la mata", per: "por mata", one: "mata", many: "matas", howMany: "Cuántas matas" },
  paquete: { the: "el paquete", per: "por paquete", one: "paquete", many: "paquetes", howMany: "Cuántos paquetes" },
};

/** Changes under 1% read as «igual»: rounding them to «0% más» would be noise. */
export const moved = (ratio) => Math.abs(ratio) >= 0.01;
export const direction = (ratio) => (!moved(ratio) ? "igual" : ratio > 0 ? "sube" : "baja");
export const signed = (ratio) => (!moved(ratio) ? "igual" : `${ratio > 0 ? "+" : "−"}${percent(ratio)}`);
export const moreOrLess = (ratio) => `${percent(ratio)} ${ratio > 0 ? "más" : "menos"}`;

const ENDINGS = { f: "a", m: "o", mp: "os" };
/** «cara», «barato», «caros» */
export const verdictWord = (verdict, product) => (verdict === "normal" ? "en su precio normal" : `${verdict.slice(0, -1)}${ENDINGS[product.gender]}`);
/** What a price is against the same weeks of earlier years, in one or two words. */
export const verdictLabel = (verdict, product) => (verdict === "normal" ? "Normal" : capital(verdictWord(verdict, product)));

export const marketAt = (slug) => marketBySlug.get(slug).at;
export const productPath = (slug) => `${SECTION}/${slug}`;
export const marketPath = (slug) => `${SECTION}/mercado/${slug}`;
export const dataPath = `${SECTION}/datos`;

export function productFacts(item) {
  const { product } = item;
  const words = grammar(product);
  const plural = isPlural(product);
  const name = product.name;
  const spec = specName(item, product);
  const unit = unitName(item.unit);
  const theUnit = unitWithArticle(item.unit);
  const at = marketAt(item.market);
  const kind = item.size && KINDS[item.size.kind];
  // A price sold by the piece or the kilo already is its own «each».
  const apart = item.size && item.size.size !== 1;
  const each = apart ? `${pesos(item.each)} ${kind.per}` : "";
  const date = fullDate(item.date);
  const be = plural ? "están" : "está";
  // «Hoy» only names a price of these days; out of season the page says when it was.
  const now = item.today ? " hoy" : "";

  const sale = saleOf(item.unit, spec);
  const comma = sale.includes(", ") ? "," : "";
  const price = `${capital(sale)}${comma} se vendió en promedio a ${pesos(item.price)} ${at} el ${longDay(item.date)} de ${item.date.slice(0, 4)}, con IVA.${apart ? ` ${item.size.size > 1 ? "Son" : "Equivale a"} ${each}.` : ""}`;
  const year = item.year && (moved(item.year.ratio) ? `A ${pesos(item.price)}, ${plural ? "cuestan" : "cuesta"} un ${moreOrLess(item.year.ratio)}` : `${plural ? "Cuestan" : "Cuesta"} ${item.year.ratio ? "casi " : ""}lo mismo`) + ` que en las mismas fechas de ${item.year.year}.`;
  // The middle price of each year, not the lowest and highest price seen: those are wider.
  const before = item.normal && `En estas semanas de ${list(item.normal.years.map(String))} su precio típico fue de ${item.normal.high / item.normal.low > 1.1 ? `${pesos(item.normal.low)} a ${pesos(item.normal.high)}, según el año; lo habitual fue ${pesos(item.normal.price)}` : `unos ${pesos(item.normal.price)}`}.`;
  const normal = item.normal && `${capital(words.the)} ${name} ${be} ${verdictWord(item.normal.verdict, product)} para la fecha. ${before}`;

  const same = item.markets.filter((row) => row.match === "igual");
  const cheapest = same.length >= 2 ? same[0] : null;
  // Several markets can share the lowest price. When all of them do, there is no cheapest one.
  const tied = cheapest ? same.filter((row) => row.price === cheapest.price) : [];
  const lowest = cheapest && { names: list(tied.map((row) => marketBySlug.get(row.market).short)), all: tied.length === same.length, rows: tied, date: tied.every((row) => row.date === cheapest.date) ? cheapest.date : null };
  return {
    name, words, plural, spec, sale, unit, theUnit, at, kind, apart, each, date, be, now,
    sentences: { price, year: year || "", normal: normal || "" },
    same, cheapest, lowest,
    variety: varietyName(item.variety, product),
    quality: qualityName(item.quality, product),
  };
}

/**
 * The three cheapest and the three dearest months, in the order of the year: only the ones that went the same way in
 * three of every four years. Under 5% there is nothing to plan with.
 */
export function monthNames(calendar) {
  if (!calendar) return { cheap: [], dear: [] };
  const known = calendar.months.filter((month) => month.ratio !== null && month.steady >= 0.75);
  const order = [...known].sort((a, b) => a.ratio - b.ratio);
  const names = (chosen) => known.filter((month) => chosen.includes(month)).map((month) => month.name);
  return { cheap: names(order.slice(0, 3).filter((month) => month.ratio <= -0.05)), dear: names(order.slice(-3).filter((month) => month.ratio >= 0.05)) };
}

/** «De 2023 a 2026», or each year when one is missing in between. */
export const spanOf = ({ years }) => (years[years.length - 1] - years[0] === years.length - 1 ? `De ${years[0]} a ${years[years.length - 1]}` : `En ${list(years.map(String))}`);
/** «cuesta», or «cuestan las cien unidades». */
export const costs = (unit) => (unitWithArticle(unit).startsWith("las ") ? "cuestan" : "cuesta");
/** People look for «el saco de papas», in plural, when what is sold holds many. */
export const manyOf = (item) => (/^\$\/(saco|malla|caja|bandeja|bins)\b/.test(item.unit) && item.product.category !== "hierba" ? item.product.plural : item.product.name);

/** Questions people type, answered with today's numbers. Only the ones the data can answer. */
export function productQuestions(item, facts) {
  const { product } = item;
  const { name, words, sale, unit, theUnit, at, kind, apart, date } = facts;
  const questions = [];
  if (apart && kind) questions.push({
    question: `¿Cuánto cuesta ${kind.the} de ${name}${facts.now}?`,
    answer: `Al por mayor, ${pesos(item.each)} ${kind.per} con IVA, según ${sale} ${at} (${date}). Es un precio de volumen.`,
  });
  questions.push({
    question: `¿Cuánto ${costs(item.unit)} ${saleOf(item.unit, manyOf(item))}?`,
    answer: `${pesos(item.price)} en promedio ${at}, con IVA (${date}). ${item.min < item.max ? `Ese día se vendió entre ${pesos(item.min)} y ${pesos(item.max)}, según el vendedor y la calidad del lote. ` : ""}Sin IVA son ${pesos(item.price / IVA)}.`,
  });
  if (item.normal) questions.push({
    question: `¿${capital(words.the)} ${name} ${facts.be} ${facts.plural ? "caros o baratos" : product.gender === "f" ? "cara o barata" : "caro o barato"}?`,
    answer: [facts.sentences.normal, facts.sentences.year].filter(Boolean).join(" "),
  });
  if (facts.cheapest) questions.push({
    question: `¿Dónde ${facts.plural ? "están más baratos" : product.gender === "f" ? "está más barata" : "está más barato"} ${words.the} ${name}?`,
    answer: `${facts.lowest.all ? `Esta semana da lo mismo: los ${facts.same.length} mercados que informaron la misma variedad, calidad y formato tienen el mismo precio` : `Entre los mercados que informaron la misma variedad, calidad y formato esta semana, el menor precio es el de ${facts.lowest.names}`}: ${pesos(facts.cheapest.price)} ${unit.startsWith("kilo") ? "el kilo" : theUnit}${facts.lowest.date ? ` (${dayAndMonth(facts.lowest.date)})` : ""}. Suma el flete antes de decidir.`,
  });
  const { cheap, dear } = monthNames(item.calendar);
  if (cheap.length) questions.push({
    question: `¿En qué mes ${facts.plural ? "bajan" : "baja"} ${words.the} ${name}?`,
    answer: `${spanOf(item.calendar)}, ${facts.plural ? "estuvieron más baratos" : product.gender === "f" ? "estuvo más barata" : "estuvo más barato"} en ${list(cheap)}${dear.length ? ` y más ${facts.plural ? "caros" : product.gender === "f" ? "cara" : "caro"} en ${list(dear)}` : ""}. Se repitió en al menos tres de cada cuatro años, pero la cosecha puede cambiarlo.`,
  });
  questions.push({
    question: "¿Estos precios incluyen IVA?",
    answer: `Sí. ODEPA informa precios con IVA. Para compararlos con el valor neto de tu factura, divide por 1,19: ${pesos(item.price)} con IVA son ${pesos(item.price / IVA)} netos.`,
  });
  return questions;
}
