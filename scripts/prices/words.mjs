/** Spanish of the price pages: numbers, dates and the names ODEPA gives to units, grades and varieties. */
const LOCALE = "es-CL";
const integer = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
/** «es-CL» leaves four-digit numbers without a point in some runtimes; de-DE groups them the way Chile writes prices. */
export const pesos = (value) => `$${integer.format(Math.round(value))}`;
export const count = (value) => integer.format(value);
export const percent = (ratio) => `${integer.format(Math.abs(Math.round(ratio * 100)))}%`;

const date = (iso) => new Date(`${iso}T12:00:00Z`);
const format = (options) => {
  const formatter = new Intl.DateTimeFormat(LOCALE, { timeZone: "UTC", ...options });
  return (iso) => formatter.format(date(iso)).replace(/\./g, "");
};
export const weekday = format({ weekday: "long" });
const dayMonth = format({ day: "numeric", month: "long" });
const monthName = format({ month: "long" });
/** «martes 22 de diciembre» */
export const longDay = (iso) => `${weekday(iso)} ${dayMonth(iso)}`;
/** «22 de diciembre de 2026» */
export const fullDate = (iso) => `${dayMonth(iso)} de ${iso.slice(0, 4)}`;
export const dayAndMonth = dayMonth;
/** «22 dic» */
export const shortDay = (iso) => `${Number(iso.slice(8))} ${monthName(iso).slice(0, 3)}`;
export const MONTHS = Array.from({ length: 12 }, (_, index) => monthName(`2026-${String(index + 1).padStart(2, "0")}-15`));

export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
/** «papa, tomate y limón» */
export const list = (items) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} ${/^h?i(?!e)/i.test(items[items.length - 1]) ? "e" : "y"} ${items[items.length - 1]}`);

const GENDER = { f: { the: "la", of: "de la", to: "a la", all: "Todas las", ending: "a" }, m: { the: "el", of: "del", to: "al", all: "Todos los", ending: "o" }, mp: { the: "los", of: "de los", to: "a los", all: "Todos los", ending: "o" } };
/** Articles of a product. «haba» and «acelga» stay regular except for the stressed «a» of «haba». */
export function grammar(product) {
  const words = GENDER[product.gender];
  if (product.odepa === "Haba") return { ...words, the: "el", of: "del", to: "al" };
  return words;
}
export const isPlural = (product) => product.gender === "mp";

/** «$/saco 25 kilos» → «saco de 25 kilos». */
export function unitName(unit) {
  const text = unit.replace(/^\$\//, "").replace(/\s*\(volumen en unidades\)/, "").trim();
  const sized = text.match(/^(\S+) \(?(\d[\d.,]*(?: a \d[\d.,]*)?) (kilos?|unidades|atados|gramos|canastillos)\)?(.*)$/);
  if (!sized) {
    const inside = text.match(/^kilo \(en (\S+) de (.+)\)$/);
    if (inside) return `kilo, en ${inside[1] === "bins" ? "bin" : inside[1]} de ${inside[2]}`;
    return text;
  }
  const [, container, size, measure, rest] = sized;
  const tail = rest.trim();
  const grams = tail.match(/^(\d+) gramos$/);
  return `${container === "bins" ? "bin" : container} de ${size} ${measure}${grams ? ` de ${grams[1]} gramos` : tail === "granel" ? " a granel" : tail ? ` ${tail}` : ""}`;
}
const FEMININE_UNIT = /^(malla|caja|bandeja|docena|media docena|unidad|cuna|trenza)\b/;
export const unitWithArticle = (unit) => {
  const name = unitName(unit);
  return `${/^cien /.test(name) ? "las" : FEMININE_UNIT.test(name) ? "la" : "el"} ${name}`;
};

const gendered = (text, product) => text.replace(/a ?\(o\)/g, product.gender === "f" ? "a" : "o").replace(/o ?\(a\)/g, product.gender === "f" ? "a" : "o");
const VARIETY_NAMES = { "Crimpson Seedless": "Crimson Seedless", Wonderfull: "Wonderful", "Start Ruby": "Star Ruby", Clemenuless: "Clemenules", "Sin especificar (morado)": "morado", "americana O Klondike": "americana", Rojas: "roja", Negras: "negra", Amarillas: "amarilla" };
const LOWER_VARIETY = /^(Larga vida|Semiduro|Dulce|Choclero|Camote|Cuatro|Zafiro|Morrón|American|Amarill|Cristal|Rosad|Verde|Clementina|Blanca|Conconin|Escarola|Marina|Español|Milanesa|Morad|Francesa|Crespo|Chilen|Argentin|Cacho|Rojas|Negras|Amarillas|Pulpa|Conservero|Tuna|Calameño|Caramelo|Tahití|Chin)/;
/** Variety as a reader would say it, or "" when ODEPA does not name one. */
export function varietyName(variety, product) {
  if (!variety || /^sin especificar$/i.test(variety)) return "";
  const text = VARIETY_NAMES[variety] ?? gendered(variety, product).replace("Dulce o Americano", "Dulce o americano");
  return LOWER_VARIETY.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
}
/** «1a nueva(o)» → «primera, nueva». */
export function qualityName(quality, product) {
  const text = gendered(quality, product).replace(/nueva ?\(o\)/g, product.gender === "f" ? "nueva" : "nuevo");
  const parts = text.match(/^(1a|2a|3a|Primera|Segunda|Tercera|Especial)\b\s*\(?([^)]*)\)?$/i);
  if (!parts) return text.toLowerCase();
  const grade = { "1a": "primera", "2a": "segunda", "3a": "tercera" }[parts[1].toLowerCase()] ?? parts[1].toLowerCase();
  const state = parts[2].trim().toLowerCase().replace(/^cosecha/, "de cosecha").replace(/^guarda/, "de guarda");
  return state ? `${grade}, ${state}` : grade;
}
/** «papa Asterix nueva de primera». */
export function specName(series, product, { noun = true } = {}) {
  const variety = varietyName(series.variety, product);
  const [grade, state = ""] = qualityName(series.quality, product).split(", ");
  const of = /^(primera|segunda|tercera)$/.test(grade) ? `de ${grade}` : grade;
  const crop = state.startsWith("de ") ? "" : state;
  return [noun ? (product.formal ?? product.name) : "", variety, crop, of, crop === state ? "" : `(${state})`].filter(Boolean).join(" ");
}
/** «el saco de 25 kilos de papa», «el kilo de palta, en caja de 17 kilos». */
export function saleOf(unit, what) {
  const name = unitWithArticle(unit);
  const [sold, container] = name.split(", ");
  return `${sold} de ${what}${container ? `, ${container}` : ""}`;
}
