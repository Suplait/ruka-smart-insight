/**
 * Draws the image each price page shows when it is shared: public/og-v3/precios/<slug>.png (1200 x 630).
 * They carry no price of the day, so they never go stale: the line is the monthly price from 2023 to 2025.
 *
 *   node scripts/prices/social-images.mjs --store <folder with the history> [--chrome <binary>] [slug ...]
 */
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import sharp from "sharp";
import { products } from "./catalog.mjs";
import { median, toDay } from "./history.mjs";
import { History } from "./store.mjs";
import { grammar } from "./words.mjs";

const { values, positionals } = parseArgs({ allowPositionals: true, options: { store: { type: "string" }, chrome: { type: "string", default: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" } } });
const root = fileURLToPath(new URL("../..", import.meta.url));
const output = path.join(root, "public/og-v3/precios");
const run = promisify(execFile);
const history = await History.open(path.resolve(values.store));
const font = (await readFile(path.join(root, "public/fonts/figtree-latin-wght.woff2"))).toString("base64");
const logo = (await readFile(path.join(root, "public/logo-ink.svg"), "utf8")).replace(/<title>.*?<\/title>/, "");

const [FROM, TO] = [toDay("2023-01-01"), toDay("2025-12-31")];
function line(slug) {
  const product = products.find((each) => each.slug === slug);
  const longest = history.series(slug)
    .filter((series) => product.lines.some((each) => each.market === series.market && each.unit === series.unit))
    .map((series) => series.days.map((day, index) => [day, series.prices[index]]).filter(([day]) => day >= FROM && day <= TO))
    .sort((a, b) => b.length - a.length)[0] ?? [];
  const months = new Map();
  for (const [day, price] of longest) {
    const month = Math.floor((day - FROM) / 30.44);
    months.set(month, [...(months.get(month) ?? []), price]);
  }
  const points = [...months].map(([month, prices]) => [month, median(prices)]);
  return points.length < 6 ? null : points;
}
function drawing(points) {
  const prices = points.map(([, price]) => price);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const at = ([month, price]) => [(month / 35) * 1200, 160 - ((price - low) / (high - low || 1)) * 140];
  // Months without a price stay empty: the line of the watermelon is three summers.
  const seasons = [];
  for (const point of points) {
    const last = seasons[seasons.length - 1];
    if (last && point[0] - last[last.length - 1][0] <= 2) last.push(point);
    else seasons.push([point]);
  }
  return seasons.filter((season) => season.length > 1).map((season) => {
    const spots = season.map(at);
    const curve = spots.map(([x, y], index) => {
      if (!index) return `M${x} ${y}`;
      const [px, py] = spots[index - 1];
      return `C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`;
    }).join("");
    return `<path d="${curve}L${spots[spots.length - 1][0]} 200L${spots[0][0]} 200Z" fill="url(#g)"/><path d="${curve}" fill="none" stroke="#a9b8ff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
  }).join("");
}
const page = ({ small, big, note, points }) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:300 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:F;color:#f2f4fb;background:radial-gradient(760px 420px at 86% -8%,#27307a 0,transparent 70%),#070a13;font-weight:600}
.logo svg{position:absolute;left:72px;top:60px;width:208px;height:36px}
.small{position:absolute;left:72px;top:150px;font-size:44px;letter-spacing:-.02em;color:#c2c8da}
.big{position:absolute;left:72px;top:${big.length > 16 ? 204 : 196}px;font-size:${big.length > 16 ? 96 : 124}px;line-height:1.08;letter-spacing:-.04em;color:#a9b8ff;white-space:nowrap}
.note{position:absolute;left:72px;right:72px;bottom:44px;display:flex;justify-content:space-between;font-size:26px;font-weight:500;color:#c2c8da}
.draw{position:absolute;left:0;bottom:92px;width:1200px;height:200px;overflow:visible}
</style><div class="logo">${logo}</div><p class="small">${small}</p><p class="big">${big}</p>
<svg class="draw" viewBox="0 0 1200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e68eb" stop-opacity=".42"/><stop offset="1" stop-color="#4e68eb" stop-opacity="0"/></linearGradient></defs>
${points ? drawing(points) : ""}</svg>
<p class="note"><span>${note}</span><span>Datos de ODEPA</span></p>`;

const jobs = products.map((product) => {
  const words = grammar(product);
  return { slug: product.slug, small: `Precio mayorista ${words.of}`, big: product.name, points: line(product.slug) };
});
const papa = jobs.find(({ slug }) => slug === "papa").points;
const wanted = [{ slug: "portada", small: "Precios mayoristas de hoy", big: "Frutas y verduras", points: papa, front: true }, ...jobs].filter(({ slug }) => !positionals.length || positionals.includes(slug));

await mkdir(output, { recursive: true });
const work = await mkdtemp(path.join(tmpdir(), "og-precios-"));
const draw = async ({ slug, front, ...job }) => {
  const note = front ? "La línea: precio de la papa, 2023 a 2025" : job.points ? "Mercados mayoristas de Chile, 2023 a 2025" : "Mercados mayoristas de Chile";
  const source = path.join(work, `${slug}.html`);
  await writeFile(source, page({ ...job, note, points: job.points }));
  await run(values.chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", `--user-data-dir=${path.join(work, `perfil-${slug}`)}`, "--window-size=1200,630", `--screenshot=${path.join(work, `${slug}.png`)}`, `file://${source}`]);
  await sharp(path.join(work, `${slug}.png`)).png({ palette: true, quality: 90, effort: 9 }).toFile(path.join(output, `${slug}.png`));
};
try {
  const queue = [...wanted];
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await draw(queue.shift()); }));
} finally {
  await rm(work, { recursive: true, force: true });
}
console.log(`${wanted.length} imágenes`);
