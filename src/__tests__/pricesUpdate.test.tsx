// @vitest-environment node
import { mkdtemp, readFile, readdir, readlink, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { markets, products } from "../../scripts/prices/catalog.mjs";
import { sheetProblem } from "../../scripts/prices/checks.mjs";
import { fillStore } from "../../scripts/prices/fixture.mjs";
import { ticks } from "../../scripts/prices/chart.mjs";
import { monthNames, productQuestions, productFacts } from "../../scripts/prices/facts.mjs";
import { combine, record, toDay } from "../../scripts/prices/history.mjs";
import { buildModel, readPrice } from "../../scripts/prices/model.mjs";
import { parseBulletin, parseWholesale } from "../../scripts/prices/odepa.mjs";
import { renderSection } from "../../scripts/prices/render.mjs";
import { History, publish } from "../../scripts/prices/store.mjs";
import { pricesTemplate } from "../../scripts/prices/template.mjs";
import { pending, readSheets } from "../../scripts/prices/update.mjs";
import { trouble } from "../../scripts/prices/watch.mjs";
import { BODY_MARK, HEAD_MARK } from "../../scripts/prices/layout.mjs";

/** /precios-mayoristas publishes prices without anybody looking, so what enters and what comes out is checked here. */
const TODAY = "2026-12-22";
const frame = { html: `<!doctype html><html lang="es-CL"><head>${HEAD_MARK}</head><body>${BODY_MARK}</body></html>`, site: [] };
const status = { revisado: `${TODAY}T15:00:00.000Z`, problema: null };

/** A workbook without compression, with the parts ODEPA's bulletin has. */
function workbook(sheets: { name: string; rows: (string | number)[][] }[]) {
  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const files: [string, string][] = [
    ["xl/workbook.xml", `<workbook><sheets>${sheets.map(({ name }, index) => `<sheet name="${name}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<Relationships>${sheets.map((_, index) => `<Relationship Id="rId${index + 1}" Target="worksheets/sheet${index + 1}.xml"/>`).join("")}</Relationships>`],
    ...sheets.map(({ rows }, index): [string, string] => [`xl/worksheets/sheet${index + 1}.xml`, `<worksheet><sheetData>${rows.map((row, at) => `<row r="${at + 1}">${row.map((value, column) => {
      const place = `${String.fromCharCode(65 + column)}${at + 1}`;
      return typeof value === "number" ? `<c r="${place}"><v>${value}</v></c>` : `<c r="${place}" t="inlineStr"><is><t>${escape(value)}</t></is></c>`;
    }).join("")}</row>`).join("")}</sheetData></worksheet>`]),
  ];
  const parts: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [name, text] of files) {
    const [title, data] = [Buffer.from(name), Buffer.from(text)];
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(title.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt16LE(title.length, 28);
    entry.writeUInt32LE(offset, 42);
    parts.push(local, title, data);
    directory.push(entry, title);
    offset += 30 + title.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...directory, end]);
}
const HEADER = ["Producto", "Varidad", "Calidad", "Volumen", "Precio máximo", "Precio mínimo", "Precio promedio", "Unidad de comercialización", "Origen"];
const serial = (date: string) => toDay(date) + 25_569;
const sheet = (name: string, date: string, rows: (string | number)[][]) => ({ name, rows: [["Precios y volúmenes"], ["Día:", serial(date)], HEADER, ...rows] });

const folders: string[] = [];
const folder = async () => {
  const created = await mkdtemp(path.join(tmpdir(), "precios-"));
  folders.push(created);
  return created;
};
afterAll(async () => { for (const created of folders) await rm(created, { recursive: true, force: true }); });

describe("what ODEPA sends", () => {
  it("reads the bulletin by market, with the date of each sheet and its misspelled header", () => {
    const { sheets, unknown } = parseBulletin(workbook([
      sheet("Hortalizas_Lo Valledor", TODAY, [["Papa", "Asterix", "Primera (nueva(o))", 1200, 17000, 16000, 16359, "$/saco 25 kilos", "Región del Maule"], ["Papa", "Asterix", "Segunda", 10, 5000, 9000, 7000, "$/saco 25 kilos", "x"]]),
      sheet("Hortalizas_Agrochillán", "2026-12-21", [["Papa", "Asterix", "Primera", 80, 11000, 11000, 11000, "$/saco 25 kilos", ""]]),
      sheet("Hortalizas_Mercado Nuevo", TODAY, [["Papa", "Asterix", "Primera", 80, 11000, 11000, 11000, "$/saco 25 kilos", ""]]),
      { name: "Resumen", rows: [["Nota"]] },
    ]));
    expect(sheets.map(({ market, date, quotes, dropped }) => [market, date, quotes.length, dropped])).toEqual([["lo-valledor", TODAY, 1, 1], ["chillan", "2026-12-21", 1, 0]]);
    expect(sheets[0].quotes[0]).toMatchObject({ product: "Papa", variety: "Asterix", avg: 16359, min: 16000, max: 17000, unit: "$/saco 25 kilos" });
    expect(unknown).toEqual(["Hortalizas_Mercado Nuevo"]);
  });

  it("stops at a bulletin that changed shape or is not a workbook", () => {
    expect(() => parseBulletin(workbook([{ name: "Hortalizas_Lo Valledor", rows: [["Día:", serial(TODAY)], ["Producto", "Precio"], ["Papa", 100]] }]))).toThrow(/another layout/);
    expect(() => parseBulletin(Buffer.from("<html>Mantención</html>".padEnd(60)))).toThrow(/not a zip/);
  });

  it("reads the yearly file cut anywhere, with quoted fields and decimal commas", async () => {
    const text = '\ufeffFecha,Mercado,Producto,Variedad / Tipo,Calidad,Volumen,Precio mínimo,Precio máximo,Precio promedio,Unidad de comercialización,Origen\n2026-12-21,Vega Central Mapocho de Santiago,Ají,"Cristal, verde",Primera,"10,5",9000,10000,"9500,5",$/caja 12 kilos,Región\n2026-12-21,Mapocho venta directa de Santiago,Ají,X,Primera,1,1,1,1,$/kilo,R\n';
    const bytes = Buffer.from(text);
    async function* chunks() { for (let at = 0; at < bytes.length; at += 7) yield bytes.subarray(at, at + 7); }
    const quotes = [];
    for await (const quote of parseWholesale(chunks())) quotes.push(quote);
    expect(quotes).toHaveLength(1);
    expect(quotes[0]).toMatchObject({ market: "vega-central-mapocho", product: "Ají", variety: "Cristal, verde", avg: 9500.5, volume: 10.5, date: "2026-12-21" });
  });
});

describe("what enters the history", () => {
  const quote = (date: string, avg: number) => ({ product: "Papa", market: "talca", variety: "Asterix", quality: "Primera", unit: "$/saco 25 kilos", date, avg, min: avg, max: avg, volume: 10 });

  it("averages the origins of the same product by volume", () => {
    expect(combine([{ ...quote(TODAY, 100), volume: 30 }, { ...quote(TODAY, 200), volume: 10, max: 250 }])).toMatchObject([{ avg: 125, min: 100, max: 250, volume: 40 }]);
  });

  it("lets a real rise in, also when the price doubles", () => {
    const product = new Map();
    for (const day of ["14", "15", "16", "17"]) record(product, quote(`2026-12-${day}`, 10000));
    expect(record(product, quote("2026-12-18", 23500))).toBe(true);
  });

  it("holds a price ten times higher until another day confirms it", () => {
    const product = new Map();
    for (const day of ["14", "15", "16", "17"]) expect(record(product, quote(`2026-12-${day}`, 10000))).toBe(true);
    expect(record(product, quote("2026-12-18", 100000))).toBe(false);
    const [series] = product.values();
    expect(series.prices).toEqual([10000, 10000, 10000, 10000]);
    expect(record(product, quote("2026-12-21", 98000))).toBe(true);
    expect(series.prices).toEqual([10000, 10000, 10000, 10000, 98000]);
  });

  it("rejects sheets from the future, repeated or cut", async () => {
    const history = await fillStore(await folder(), "2026-12-21");
    const today = toDay(TODAY);
    const last = history.series("papa").find(({ market }: { market: string }) => market === "lo-valledor");
    const all = [...history.products].flatMap(([slug, series]) => [...series.values()].filter((item) => item.market === "lo-valledor").map((item) => ({ slug, item })));
    const names = (slug: string) => history.catalog.get(slug).odepa;
    const day = last.days[last.days.length - 1];
    const same = all.filter(({ slug }) => history.catalog.get(slug).category !== "fruta").map(({ slug, item }) => ({ product: names(slug), variety: item.variety, quality: item.quality, unit: item.unit, avg: item.prices[item.prices.length - 1], volume: item.detail[item.detail.length - 1][3] }));
    const input = { market: "lo-valledor", kind: "Hortalizas", date: TODAY, prices: same };
    expect(day).toBe(toDay("2026-12-21"));
    expect(sheetProblem({ ...input, date: "2026-12-23" }, history, today)).toMatch(/futura/);
    expect(sheetProblem(input, history, today)).toMatch(/repite/);
    const moved = same.map((price) => ({ ...price, avg: price.avg + 50 }));
    expect(sheetProblem({ ...input, prices: moved }, history, today)).toBeNull();
    expect(sheetProblem({ ...input, prices: moved.slice(0, 8) }, history, today)).toMatch(/trae 8 precios/);
  });

  it("enters the good sheets of a bulletin and says which one it left out", async () => {
    const history = await fillStore(await folder(), "2026-12-21");
    const rows = [["Papa", "Asterix", "Primera", 500, 5000, 4000, 4500, "$/saco 25 kilos", ""]];
    const notes = readSheets(history, parseBulletin(workbook([sheet("Hortalizas_Macroferia Talca", TODAY, rows), sheet("Hortalizas_Agronor", "2026-12-28", rows), sheet("Hortalizas_Vega Monumental", "2026-10-01", rows)])), TODAY);
    expect(notes).toEqual(["Hortalizas de arica (2026-12-28): tiene fecha futura"]);
    expect(history.count("talca", TODAY)).toBe(1);
    expect(history.count("concepcion", "2026-10-01")).toBe(0);
    // Asked for by hand, a sheet that is too old is not left out in silence.
    expect(readSheets(history, parseBulletin(workbook([sheet("Hortalizas_Vega Monumental", "2026-10-01", rows)])), TODAY, { asked: true })).toEqual(["Hortalizas de concepcion (2026-10-01): tiene más de una semana, la recupera --week"]);
  });
});

describe("what a price says", () => {
  /** One price every weekday since 2023, from the date it is given. */
  const series = (price: (iso: string) => number, last: string) => {
    const days: number[] = [];
    for (let day = toDay("2023-01-02"); day <= toDay(last); day += 1) if (![2, 3].includes(day % 7)) days.push(day);
    return { market: "lo-valledor", variety: "Asterix", quality: "Primera", unit: "$/saco 25 kilos", days, prices: days.map((day) => price(new Date(day * 86_400_000).toISOString().slice(0, 10))), detail: [] };
  };

  it("names the right years on the last days of December", () => {
    for (const day of ["2026-12-30", "2026-12-31", "2027-01-04"]) {
      const { year, normal } = readPrice(series(() => 1000, day), toDay(day));
      const now = Number(day.slice(0, 4));
      expect(year?.year, day).toBe(now - 1);
      expect(normal?.years, day).toEqual([now - 3, now - 2, now - 1]);
    }
  });

  it("calls dear only what is more than 10% over the usual price", () => {
    const today = "2026-12-22";
    const verdict = (price: number) => readPrice(series((iso) => (iso >= "2026-12-01" ? price : 100), today), toDay(today)).normal?.verdict;
    expect([verdict(110), verdict(111), verdict(90), verdict(89)]).toEqual(["normal", "caro", "normal", "barato"]);
  });

  it("measures last year in the same weeks as the usual price", () => {
    // Twelve days away the price of 2025 was another one: a shorter window would leave last year out of the range.
    const reading = readPrice(series((iso) => (iso.startsWith("2025-12") && iso >= "2025-12-12" ? 50 : iso.startsWith("2025") ? 80 : iso.startsWith("2026") ? 90 : 100), "2026-12-22"), toDay("2026-12-22"));
    expect(reading.year!.price).toBeGreaterThanOrEqual(reading.normal!.low);
    expect(reading.year!.price).toBeLessThanOrEqual(reading.normal!.high);
  });

  type Changed = { market: string; days: number[]; prices: number[] };
  /** The invented history with some product or market changed, and the pages it gives. */
  const altered = async (change: (item: Changed, slug: string) => void) => {
    const history = await fillStore(await folder(), TODAY);
    for (const [slug, all] of history.products) for (const item of all.values()) change(item, slug);
    const model = await buildModel({ load: (slug: string) => history.series(slug), consumer: history.consumer, ...history.days(), published: products.map(({ slug }: { slug: string }) => slug) });
    history.state.pages = { "/precios-mayoristas/tomate": { hash: "x", published: TODAY, modified: TODAY } };
    return { history, model, page: async (name: string) => (await renderSection({ history, frame, today: TODAY, status })).files.get(`md/${name}.md`)! };
  };
  const cutAt = (item: Changed, day: string) => {
    const keep = item.days.filter((each) => each <= toDay(day)).length;
    item.days.length = keep;
    item.prices.length = keep;
  };

  it("compares two markets only on the same day", async () => {
    const same = await altered(() => {});
    expect(await same.page("mercado/talca")).toMatch(/Frente a Lo Valledor/);
    const late = await altered((item) => { if (item.market === "talca") cutAt(item, "2026-12-21"); });
    expect(await late.page("mercado/talca")).not.toMatch(/Frente a Lo Valledor|más barato Talca/);
  }, 30_000);

  it("leaves out of the lowest price a market without prices this week", async () => {
    const { model } = await altered((item) => { if (item.market === "talca") cutAt(item, "2026-12-11"); });
    const tomate = model.items.find(({ product }: { product: { slug: string } }) => product.slug === "tomate");
    expect(tomate.markets.map(({ market }: { market: string }) => market)).toEqual(["lo-valledor", "vega-central-mapocho"]);
  }, 30_000);

  it("names every market that shares the lowest price", async () => {
    const level = (...slugs: string[]) => altered((item, slug) => { if (slug === "tomate" && slugs.includes(item.market)) item.prices[item.prices.length - 1] = 3000; });
    const two = await (await level("lo-valledor", "talca")).page("tomate");
    expect(two).toMatch(/Lo Valledor y Talca tienen el menor precio entre los 3 mercados/);
    expect(two.match(/· Menor precio/g)).toHaveLength(2);
    const all = await (await level("lo-valledor", "talca", "vega-central-mapocho")).page("tomate");
    expect(all).toMatch(/Los 3 mercados .* tienen el mismo precio: \$3\.000\./);
    expect(all).not.toMatch(/· Menor precio/);
  }, 30_000);

  it("says what the other markets have when its own stopped reporting", async () => {
    const page = await (await altered((item, slug) => { if (slug === "tomate" && item.market === "lo-valledor") cutAt(item, "2026-12-10"); })).page("tomate");
    expect(page).toMatch(/Sin precio reciente de esta variedad y formato en Lo Valledor\. El último: jueves 10 de diciembre/);
    expect(page).toMatch(/\[Talca\]/);
    expect(page).not.toMatch(/Precio del tomate hoy|para la fecha/);
  }, 30_000);

  it("puts whole months in the table, each with its middle price", async () => {
    const { page, history } = await altered(() => {});
    const papa = history.series("papa").find(({ market }: { market: string }) => market === "lo-valledor");
    const prices = papa.prices.filter((_: number, index: number) => papa.days[index] >= toDay("2025-12-01") && papa.days[index] <= toDay("2025-12-31")).sort((a: number, b: number) => a - b);
    const pesos = (value: number) => "$" + Math.round(value).toLocaleString("es-CL");
    const half = Math.floor(prices.length / 2);
    const middle = prices.length % 2 ? prices[half] : (prices[half - 1] + prices[half]) / 2;
    expect(prices.length).toBeGreaterThan(20);
    expect(await page("papa")).toContain(`| Dic 2025 | ${pesos(middle).replace(/^(\$\d)(\d{3})$/, "$1.$2")} |`);
  }, 30_000);

  it("draws an axis when the price never moved", () => {
    const marks = ticks(10000, 10000);
    expect(marks[0]).toBeLessThan(10000);
    expect(marks[marks.length - 1]).toBeGreaterThanOrEqual(10000);
    expect(ticks(0, 0).length).toBeGreaterThan(1);
  });

  it("only names the months that repeat almost every year", () => {
    const month = (name: string, ratio: number, steady: number) => ({ name, ratio, steady });
    expect(monthNames({ months: [month("enero", -0.3, 1), month("febrero", -0.4, 0.5), month("marzo", 0.2, 0.75), month("abril", 0.5, 0.5), month("mayo", 0.02, 1)], years: [] })).toEqual({ cheap: ["enero"], dear: ["marzo"] });
  });

  it("does not call «hoy» a price of another season", async () => {
    const history = await fillStore(await folder(), TODAY);
    const papa = history.products.get("papa");
    // Every market stopped reporting it in September.
    for (const item of papa.values()) {
      const keep = item.days.filter((day: number) => day <= toDay("2026-09-01")).length;
      item.days.length = item.prices.length = keep;
      item.detail = [];
    }
    history.state.pages["/precios-mayoristas/papa"] = { hash: "x", published: "2026-08-01", modified: "2026-08-01" };
    const { files, model } = await renderSection({ history, frame, today: TODAY, status });
    const item = model.items.find(({ product }: { product: { slug: string } }) => product.slug === "papa");
    expect([item.fresh, item.today, item.week, item.normal]).toEqual([false, false, null, null]);
    const text = files.get("md/papa.md")!;
    expect(text).not.toMatch(/\bhoy\b|para la fecha/);
    expect(text).toMatch(/1 de septiembre de 2026/);
    expect(files.get("html/papa/index.html")).toContain("<title>Precio de la papa en Chile");
    expect(files.get("md/tomate.md")).toMatch(/Precio del tomate hoy/);
  });

  it("leaves a market that stopped reporting for one that still does", async () => {
    const history = await fillStore(await folder(), TODAY);
    for (const all of history.products.values()) for (const item of all.values()) if (item.market === "lo-valledor") {
      const keep = item.days.filter((day: number) => day <= toDay("2026-12-01")).length;
      item.days.length = item.prices.length = keep;
    }
    // Asparagus is the one product here whose list of references goes on to a market that still reports.
    const asparagus = history.products.get("esparragos");
    const talca = [...asparagus.values()].find((item: { market: string }) => item.market === "talca");
    asparagus.set("la-calera", { ...talca, market: "la-calera" });
    const model = await buildModel({ load: (slug: string) => history.series(slug), consumer: history.consumer, ...history.days() });
    const item = model.items.find(({ product }: { product: { slug: string } }) => product.slug === "esparragos");
    expect([item.market, item.fresh, item.today]).toEqual(["la-calera", true, true]);
    history.state.pages = Object.fromEntries(products.map(({ slug }: { slug: string }) => [`/precios-mayoristas/${slug}`, { hash: "x", published: TODAY, modified: TODAY }]));
    const { files } = await renderSection({ history, frame, today: TODAY, status });
    // The watch looks at this date: the others reporting must not hide that the reference is missing.
    expect(JSON.parse(files.get("html/estado.json")!).fecha).toBe("2026-12-01");
  });

  it("promises nothing about shops in the price of a kilo", async () => {
    const history = await fillStore(await folder(), TODAY);
    const model = await buildModel({ load: (slug: string) => history.series(slug), consumer: history.consumer, ...history.days() });
    for (const item of model.items) for (const { answer } of productQuestions(item, productFacts(item))) expect(answer).not.toMatch(/supermercado pagas más/);
  });

  it("keeps a failure in sight until it is solved", () => {
    expect(pending({ notes: [], week: "2026-12-18" }, "2026-12-25")).toBeNull();
    expect(pending({ notes: [], week: "2026-12-18" }, "2026-12-28")).toMatch(/semanal no termina desde el 2026-12-18/);
    expect(pending({ notes: ["Hoja desconocida: X"], week: null }, TODAY)).toBe("Hoja desconocida: X");
    expect(pending({ notes: [], week: TODAY, pages: { "/precios-mayoristas/papa": {}, "/precios-mayoristas/quinoto": {} } }, TODAY)).toMatch(/ya publicadas: \/precios-mayoristas\/quinoto$/);
  });
});

describe("what gets published", () => {
  let root: string;
  let history: Awaited<ReturnType<typeof fillStore>>;
  let first: { files: Map<string, string>; model: { items: unknown[] } };
  beforeAll(async () => {
    root = await folder();
    history = await fillStore(root, TODAY);
    first = await renderSection({ history, frame, today: TODAY, status });
  }, 30_000);
  const pages = () => [...first.files].filter(([name]) => name.endsWith("index.html"));

  it("writes a complete page for every product and market", () => {
    expect(pages().length).toBeGreaterThan(60);
    const titles = new Set<string>();
    for (const [name, html] of pages()) {
      const at = name.replace(/^html\/|\/?index\.html$/g, "");
      const canonical = `https://www.ruka.ai/precios-mayoristas${at ? `/${at}` : ""}`;
      expect(html, name).toContain(`<link rel="canonical" href="${canonical}">`);
      expect(html.match(/<h1\b/g), name).toHaveLength(1);
      expect(html, name).not.toMatch(/undefined|NaN|Infinity|\[object|\[\[precios/);
      const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? "";
      expect(title.length, title).toBeLessThanOrEqual(65);
      titles.add(title);
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
      expect(new Set(ids).size, name).toBe(ids.length);
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) expect(() => JSON.parse(json), name).not.toThrow();
      // Every link inside the section has a page or a file.
      for (const [, href] of html.matchAll(/href="\/precios-mayoristas\/?([^"#?]*)"/g)) {
        expect(first.files.has(`html/${href ? `${href}/` : ""}index.html`) || first.files.has(`html/${href}`), `${name} → ${href}`).toBe(true);
      }
    }
    expect(titles.size).toBe(pages().length);
  });

  it("lists every page in its sitemap and gives each one its Markdown", () => {
    const listed = [...first.files.get("html/sitemap.xml")!.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, address]) => address);
    expect(listed).toHaveLength(pages().length);
    for (const address of listed) {
      const name = address.replace("https://www.ruka.ai/precios-mayoristas", "").slice(1) || "index";
      const text = first.files.get(`md/${name}.md`)!;
      expect(text, name).toContain(`url: ${address}`);
      expect(text, name).not.toMatch(/<\/?[a-z]+[^>]*>|undefined|NaN|&[a-z]+;|Comparar con lo que pago/);
    }
    expect(first.files.get("md/papa.md")).toMatch(/\| Mes \| Precio típico \|/);
  });

  it("keeps the date of a page until its content changes", async () => {
    const again = await renderSection({ history, frame, today: "2026-12-23", status });
    const date = (files: Map<string, string>) => files.get("html/sitemap.xml")!.match(/papa<\/loc><lastmod>([^<]+)/)?.[1];
    expect(date(again.files)).toBe(TODAY);
  });

  it("never drops a page that is already public", async () => {
    const silent = markets.find(({ slug }: { slug: string }) => !history.days().lastDays.has(slug))!.slug;
    history.state.pages[`/precios-mayoristas/mercado/${silent}`] = { hash: "x", published: TODAY, modified: TODAY };
    await expect(renderSection({ history, frame, today: TODAY, status })).rejects.toThrow(/Faltarían páginas/);
    delete history.state.pages[`/precios-mayoristas/mercado/${silent}`];
  });

  it("goes on after returning to a release without some page, and remembers it", async () => {
    const newer = { hash: "x", published: TODAY, modified: TODAY };
    history.state.pages["/precios-mayoristas/producto-de-otra-version"] = newer;
    const { files } = await renderSection({ history, frame, today: TODAY, status });
    expect(history.state.pages["/precios-mayoristas/producto-de-otra-version"]).toEqual(newer);
    expect(files.get("html/sitemap.xml")).not.toContain("producto-de-otra-version");
    delete history.state.pages["/precios-mayoristas/producto-de-otra-version"];
  });

  it("asks for an address before the CSV, with a form that works by itself, and announces no public file", () => {
    expect([...first.files.keys()].filter((name) => name.endsWith(".csv") && !name.startsWith("csv/"))).toEqual([]);
    for (const [name, content] of first.files) if (!name.startsWith("csv/")) expect(content, name).not.toMatch(/\.csv\b|DataDownload/);
    const forms = pages().map(([name, html]) => ({ name, forms: html.match(/<details class="pm-csv"[\s\S]*?<\/details>/g) ?? [], html }));
    for (const { name, forms: [form, ...rest] } of forms) {
      expect(rest, name).toEqual([]);
      expect(form, name).toMatch(/<form method="post" action="\/api\/prices\/download">/);
      expect(first.files.has(`csv/${form.match(/name="file" value="([^"]+)"/)![1]}.csv`), name).toBe(true);
      expect(form, name).toContain(`name="page" value="${`/precios-mayoristas/${name.replace(/^html\/|\/?index\.html$/g, "")}`.replace(/\/$/, "")}"`);
      expect(form, name).toMatch(/aceptas que Ruka guarde tu correo y te escriba sobre estos precios y sobre Ruka[\s\S]*href="\/privacy"/);
    }
    expect(first.files.get("html/mercado/talca/index.html")).toContain('name="file" value="mercado/talca"');
    expect(first.files.get("md/mercado/talca.md")).not.toMatch(/Tu correo|Descargar/);
  });

  it("hides from session recordings what somebody pays", () => {
    const html = first.files.get("html/papa/index.html")!;
    expect(html).toMatch(/<div class="[^"]*pm-check"[^>]*data-clarity-mask="true"/);
    expect(html).toMatch(/<details class="pm-csv"[^>]*data-clarity-mask="true"/);
  });

  it("starts again over damaged files without forgetting which pages are public", async () => {
    const broken = await folder();
    const before = await fillStore(broken, TODAY);
    before.state.pages = { "/precios-mayoristas/papa": { hash: "x", published: TODAY, modified: TODAY } };
    await before.save();
    await writeFile(path.join(broken, "datos/productos/papa.json"), "{");
    await expect(History.open(broken)).rejects.toThrow();
    const again = await History.open(broken, { empty: true });
    expect(again.series("tomate")).toEqual([]);
    expect(Object.keys(again.state.pages)).toEqual(["/precios-mayoristas/papa"]);
  });

  it("does not publish active text that came in a name", () => {
    const [{ quotes }] = parseBulletin(workbook([sheet("Hortalizas_Agronor", TODAY, [["Papa", "[Compra](https://malo.example)<script>", "=1+1|x", 10, 5000, 4000, 4500, `$/saco 25 kilos ${"x".repeat(90)}`, ""]])])).sheets;
    expect(quotes[0].variety).toBe("Compra(https//malo.example)script");
    expect(quotes[0].quality).toBe("11x");
    expect(quotes[0].unit.length).toBeLessThanOrEqual(60);
  });

  it("publishes whole versions and keeps three", async () => {
    await history.save();
    for (const id of ["1", "2", "3", "4"]) await publish(root, id, new Map([["html/index.html", id]]));
    expect(await readlink(path.join(root, "publicado"))).toBe(path.join("versiones", "4"));
    expect((await readdir(path.join(root, "versiones"))).sort()).toEqual(["2", "3", "4"]);
    expect(await readFile(path.join(root, "publicado/html/index.html"), "utf8")).toBe("4");
    expect((await History.open(root)).state.pages["/precios-mayoristas/papa"].published).toBe(TODAY);
  });

  it("leaves nothing behind when a version cannot be written", async () => {
    const root = await folder();
    await publish(root, "1", new Map([["html/index.html", "uno"]]));
    await expect(publish(root, "2", new Map([["html/index.html", "dos"], ["html/index.html/papa", "tres"]]))).rejects.toThrow();
    expect(await readdir(path.join(root, "versiones"))).toEqual(["1"]);
    expect(await readFile(path.join(root, "publicado/html/index.html"), "utf8")).toBe("uno");
  });

  it("writes numbers that a spreadsheet of Chile opens in columns, without running formulas", () => {
    const [head, row] = first.files.get("csv/papa.csv")!.split("\r\n");
    expect(head).toBe("\ufefffecha;mercado;producto;variedad;calidad;unidad;precio_promedio_con_iva");
    expect(row).toMatch(/^2023-01-0\d;/);
    expect(first.files.get("csv/hoy.csv")).not.toMatch(/(^|;)[=@]/m);
  });
});

describe("the frame of the site", () => {
  const base = '<!doctype html><html lang="es"><head><!-- SEO:START --><title>x</title><!-- SEO:END --><script type="module" crossorigin src="/assets/index-aaaaaaaa.js"></script><link rel="modulepreload" href="/assets/v-aaaaaaaa.js"><link rel="stylesheet" href="/assets/index-aaaaaaaa.css"></head><body><!-- APP:START --><div id="root">home</div><!-- APP:END --></body></html>';
  const manifest = { "src/prices/main.ts": { isEntry: true, file: "assets/precios-bbbbbbbb.js", css: ["assets/precios-bbbbbbbb.css"] } };
  const content = { html: "<header></header>[[precios-cuerpo]]<footer></footer>", font: "/assets/f.woff2" };

  it("leaves the app of the site out, because it would replace the page", () => {
    const page = pricesTemplate({ baseHtml: base, frame: content, bodyText: "[[precios-cuerpo]]", manifest });
    expect(page).toContain(`<header></header>${BODY_MARK}<footer></footer>`);
    expect(page).toContain('src="/assets/precios-bbbbbbbb.js"');
    expect(page).not.toMatch(/index-aaaaaaaa|modulepreload|id="root"/);
  });

  it("fails the build when the site changes the marks it depends on", () => {
    expect(() => pricesTemplate({ baseHtml: base.replace(/APP:/g, "OTRA:"), frame: content, bodyText: "[[precios-cuerpo]]", manifest })).toThrow();
  });
});

describe("the daily watch", () => {
  const now = Date.parse("2026-12-22T20:45:00Z");
  const fine = { revisado: "2026-12-22T20:40:00.000Z", problema: null, fecha: TODAY };
  it("speaks up when the update failed, stopped or has no new prices", () => {
    expect(trouble(fine, now)).toBeNull();
    expect(trouble({ ...fine, fecha: "2026-12-17" }, now)).toBeNull();
    expect(trouble({ ...fine, problema: "Falló" }, now)).toBe("Falló");
    expect(trouble({ ...fine, revisado: "2026-12-21T20:40:00.000Z" }, now)).toMatch(/no corre/);
    expect(trouble({ ...fine, fecha: "2026-12-14" }, now)).toMatch(/Los últimos precios/);
    expect(trouble({} as never, now)).toMatch(/no corre/);
  });
});
