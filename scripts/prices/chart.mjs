/**
 * The price chart as plain numbers and paths. The server draws the first view with it and the browser redraws the
 * other one, so both always agree. The drawing stretches with its box (0-1000 by 0-400) and every label is HTML placed
 * in percentages: text keeps its size on a phone.
 */
export const WIDTH = 1000;
export const HEIGHT = 400;
/** Days without a price after which the line breaks instead of inventing the way between two points. */
const GAP = 24;
const DAY = 86_400_000;
const round = (value) => Math.round(value * 10) / 10;

/** Round steps: 1, 2, 2.5 or 5 times a power of ten. */
export function ticks(low, high, target = 4) {
  // The same price all along still needs an axis.
  if (!(high > low)) [low, high] = [low * 0.9, high * 1.1 || 1];
  // Starts at zero unless that would flatten the line into the top of the chart.
  const from = low < high * 0.45 ? 0 : low - (high - low) * 0.15;
  const rough = (high - from) / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((size) => size >= rough);
  const first = Math.floor(from / step) * step;
  const values = [];
  for (let value = first; ; value += step) {
    values.push(Math.round(value * 100) / 100);
    if (value >= high) break;
  }
  return values;
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
function timeTicks(start, end) {
  const marks = [];
  const years = end - start > 500;
  const cursor = new Date(start * DAY);
  cursor.setUTCDate(1);
  for (cursor.setUTCMonth(cursor.getUTCMonth() + 1); cursor.getTime() / DAY <= end; cursor.setUTCMonth(cursor.getUTCMonth() + 1)) {
    const month = cursor.getUTCMonth();
    if (years && month !== 0) continue;
    marks.push({ day: cursor.getTime() / DAY, label: years ? String(cursor.getUTCFullYear()) : MONTHS[month] });
  }
  return marks;
}

/**
 * `points` are [day, price] in order; `band` are [day, low, high, usual]. Days count from 1970, like the history.
 * Returns the paths, the marks of both axes and the two scales, in percentages of the box.
 */
export function drawChart({ points, band = [], start, end }) {
  const values = [...points.map((point) => point[1]), ...band.flatMap(([, low, high]) => [low, high])];
  const marks = ticks(Math.min(...values), Math.max(...values));
  const [floor, top] = [marks[0], marks[marks.length - 1]];
  const x = (day) => ((day - start) / (end - start)) * 100;
  const y = (price) => 100 - ((price - floor) / (top - floor)) * 100;
  const at = (day, price) => `${round((x(day) / 100) * WIDTH)} ${round((y(price) / 100) * HEIGHT)}`;
  const line = points.map(([day, price], index) => `${index && day - points[index - 1][0] <= GAP ? "L" : "M"}${at(day, price)}`).join("");
  const stretches = [];
  for (const week of band) {
    const current = stretches[stretches.length - 1];
    if (current && week[0] - current[current.length - 1][0] <= GAP) current.push(week);
    else stretches.push([week]);
  }
  const long = stretches.filter((weeks) => weeks.length > 1);
  const bands = long.map((weeks) => `M${weeks.map(([day, , high]) => at(day, high)).join("L")}L${[...weeks].reverse().map(([day, low]) => at(day, low)).join("L")}Z`).join("");
  const usual = long.map((weeks) => `M${weeks.map(([day, , , price]) => at(day, price)).join("L")}`).join("");
  return { line, band: bands, usual, x, y, yTicks: marks.map((value) => ({ value, at: round(y(value)) })), xTicks: timeTicks(start, end).map(({ day, label }) => ({ label, at: round(x(day)) })) };
}

/** A line without axes for a table row, in a 100 by 28 box. */
export function sparkline(points, start, end) {
  if (points.length < 2) return "";
  const prices = points.map((point) => point[1]);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const spread = high - low || 1;
  return points.map(([day, price], index) => `${index && day - points[index - 1][0] <= GAP * 1.5 ? "L" : "M"}${round(((day - start) / (end - start)) * 100)} ${round(26 - ((price - low) / spread) * 24)}`).join("");
}
