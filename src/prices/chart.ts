import { drawChart } from "../../scripts/prices/chart.mjs";

type Point = [day: number, price: number];
type Week = [day: number, low: number, high: number, usual: number];
export type ChartData = { start: number; end: number; year: Point[]; band: Week[]; all: Point[] };

const pesos = (value: number) => `$${Math.round(value).toLocaleString("de-DE")}`;
const day = (value: number) => new Intl.DateTimeFormat("es-CL", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(value * 86_400_000).replace(/[.,]/g, "");

/** The two views of the chart and the reading under the pointer. The server already drew the first view. */
export function startChart(plot: HTMLElement, data: ChartData) {
  const find = <T extends Element>(selector: string) => plot.querySelector<T>(selector)!;
  const cursor = find<HTMLElement>("[data-cursor]");
  const tip = find<HTMLElement>("[data-tip]");
  const views = {
    year: { points: data.year.map(([at, price]): Point => [at + data.start, price]), band: data.band.map(([at, low, high, price]): Week => [at + data.start, low, high, price]), start: data.start, end: data.end },
    all: { points: data.all, band: [] as Week[], start: data.all[0]?.[0] ?? data.start, end: data.end },
  };
  let view: "year" | "all" = "year";
  let drawn = drawChart(views.year);
  let index = -1;

  const hide = () => {
    index = -1;
    cursor.hidden = true;
    tip.hidden = true;
  };
  const read = (next: number) => {
    const { points, band } = views[view];
    index = Math.max(0, Math.min(points.length - 1, next));
    const [at, price] = points[index];
    const x = drawn.x(at);
    cursor.style.setProperty("--x", `${x}%`);
    cursor.style.setProperty("--y", `${drawn.y(price)}%`);
    const usual = band.find(([week]) => Math.abs(week - at) <= 4);
    const value = document.createElement("strong");
    value.textContent = pesos(price);
    tip.replaceChildren(value, view === "all" ? `Semana del ${day(at)}` : day(at), ...(usual ? [document.createElement("br"), `Lo habitual: ${pesos(usual[3])}`, document.createElement("br"), `Otros años: ${pesos(usual[1])} a ${pesos(usual[2])}`] : []));
    cursor.hidden = false;
    tip.hidden = false;
    // Beside the pointer, on the side with room, and always whole inside the chart.
    const room = plot.clientWidth - tip.offsetWidth;
    const from = (x / 100) * plot.clientWidth;
    tip.style.setProperty("--left", `${Math.max(0, Math.min(room, x > 55 ? from - tip.offsetWidth - 14 : from + 14))}px`);
  };

  const point = (event: PointerEvent) => {
    const box = plot.getBoundingClientRect();
    const { points, start, end } = views[view];
    const at = start + ((event.clientX - box.left) / box.width) * (end - start);
    let low = 0;
    let high = points.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (points[middle][0] < at) low = middle;
      else high = middle;
    }
    read(at - points[low][0] < points[high][0] - at ? low : high);
  };
  plot.addEventListener("pointermove", point);
  plot.addEventListener("pointerdown", point);
  // A finger leaves the chart every time it is lifted: what it found stays until the reader goes elsewhere.
  plot.addEventListener("pointerleave", (event) => { if (event.pointerType !== "touch") hide(); });
  plot.addEventListener("blur", hide);
  plot.tabIndex = 0;
  plot.setAttribute("role", "group");
  plot.setAttribute("aria-label", "Gráfico del precio. Usa las flechas para leer cada día.");
  plot.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, PageDown: -20, PageUp: 20 }[event.key];
    const { points } = views[view];
    if (step) read(index < 0 ? points.length - 1 : index + step);
    else if (event.key === "Home") read(0);
    else if (event.key === "End") read(points.length - 1);
    else if (event.key === "Escape") return hide();
    else return;
    event.preventDefault();
  });

  const show = (next: "year" | "all") => {
    view = next;
    const chart = views[view];
    drawn = drawChart(chart);
    hide();
    find("[data-line]").setAttribute("d", drawn.line);
    find("[data-band]").setAttribute("d", drawn.band);
    find("[data-usual]").setAttribute("d", drawn.usual);
    plot.dataset.view = next;
    const label = (selector: string, name: string, marks: { at: number; text: string }[]) => find(selector).replaceChildren(...marks.map(({ at, text }) => {
      const node = document.createElement("span");
      node.style.setProperty(name, `${at}%`);
      node.textContent = text;
      return node;
    }));
    label(".pm-plot__y", "--y", drawn.yTicks.map(({ at, value }) => ({ at, text: pesos(value) })));
    find(".pm-plot__y").append(...drawn.yTicks.map(({ at }) => {
      const rule = document.createElement("i");
      rule.style.setProperty("--y", `${at}%`);
      return rule;
    }));
    label(".pm-plot__x", "--x", drawn.xTicks.map(({ at, label: text }) => ({ at, text })));
    const last = find<HTMLElement>(".pm-plot__last");
    const [at, price] = chart.points[chart.points.length - 1];
    last.style.setProperty("--x", `${drawn.x(at)}%`);
    last.style.setProperty("--y", `${drawn.y(price)}%`);
  };
  return show;
}
