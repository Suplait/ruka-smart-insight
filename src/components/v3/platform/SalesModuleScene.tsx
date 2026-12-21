import { Store } from "lucide-react";
import { Sheet, vars, type SceneProps } from "@/components/v3/platform/platformParts";
import "@/styles/v3/plat-sales.css";

/** "$18.640.200" back to a number: the scene data arrives already printed. */
const amount = (label: string) => Number(label.replace(/[^\d]/g, ""));

/** The example month runs from Tuesday 1 to Thursday 17 of December: weekday of each day, Sunday = 0. */
const DAYS = 17;
const weekday = (day: number) => (day + 1) % 7;
/** How much a weekday sells (weekends more), and how much the business buys that day (deliveries in bursts). */
const SELLS = [1.05, 0.78, 0.84, 0.9, 1, 1.28, 1.5];
const BUYS = [0, 1.7, 0.35, 1.25, 0.3, 1.4, 0.15];

/*
 * The chart is drawn in units of the sheet (1 = 1em), so lines keep their weight at any size. Two layouts,
 * mirrored in plat-sales.css: the wide sheet (52 × 36) keeps a column at the right for the gap figure; the
 * phone sheet (31 × 38) puts the figure above the end of the curves.
 */
type Frame = { w: number; h: number; x0: number; x1: number; y0: number; y1: number; bx: number };
const WIDE: Frame = { w: 52, h: 36, x0: 2.6, x1: 32.6, y0: 8, y1: 31.4, bx: 34.4 };
const NARROW: Frame = { w: 31, h: 38, x0: 2, x1: 26.6, y0: 14.6, y1: 33.6, bx: 28.4 };

type Point = readonly [number, number];
type Segment = { from: Point; c1: Point; c2: Point; to: Point };

const r = (value: number) => Math.round(value * 100) / 100;
const pt = ([x, y]: Point) => `${r(x)} ${r(y)}`;

/** Monotone cubic through the points (Fritsch–Carlson): a cumulative curve never dips between two days. */
function monotone(points: readonly Point[]): Segment[] {
  const slopes = points.slice(1).map(([x, y], index) => (y - points[index][1]) / (x - points[index][0]));
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0];
    if (index === points.length - 1) return slopes[index - 1];
    const [before, after] = [slopes[index - 1], slopes[index]];
    return before * after <= 0 ? 0 : (before + after) / 2;
  });
  slopes.forEach((slope, index) => {
    if (slope === 0) {
      tangents[index] = 0;
      tangents[index + 1] = 0;
      return;
    }
    const a = tangents[index] / slope;
    const b = tangents[index + 1] / slope;
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      tangents[index] = tau * a * slope;
      tangents[index + 1] = tau * b * slope;
    }
  });
  return slopes.map((_, index) => {
    const from = points[index];
    const to = points[index + 1];
    const third = (to[0] - from[0]) / 3;
    return {
      from,
      c1: [from[0] + third, from[1] + tangents[index] * third],
      c2: [to[0] - third, to[1] - tangents[index + 1] * third],
      to,
    };
  });
}

const forward = (segments: Segment[]) => segments.map((s) => `C${pt(s.c1)} ${pt(s.c2)} ${pt(s.to)}`).join(" ");
const backward = (segments: Segment[]) =>
  [...segments]
    .reverse()
    .map((s) => `C${pt(s.c2)} ${pt(s.c1)} ${pt(s.from)}`)
    .join(" ");

/** Running total of `total` over the days of the month, spread by weekday `weights`, as points of `frame`. */
function cumulative(total: number, weights: readonly number[], max: number, frame: Frame): Point[] {
  const daily = Array.from({ length: DAYS }, (_, index) => weights[weekday(index + 1)]);
  const sum = daily.reduce((acc, value) => acc + value, 0);
  const x = (day: number) => frame.x0 + (day / DAYS) * (frame.x1 - frame.x0);
  const y = (value: number) => frame.y1 - (value / max) * (frame.y1 - frame.y0);
  let running = 0;
  return [[x(0), y(0)] as Point].concat(
    daily.map((weight, index) => {
      running += (weight / sum) * total;
      return [x(index + 1), y(running)] as Point;
    }),
  );
}

/** Both curves, the band between them and the bracket that measures it, for one frame. */
function chart(sold: number, bought: number, frame: Frame) {
  const max = sold * 1.04;
  const sales = monotone(cumulative(sold, SELLS, max, frame));
  const purchases = monotone(cumulative(bought, BUYS, max, frame));
  const start = sales[0].from;
  const salesEnd = sales[sales.length - 1].to;
  const purchasesEnd = purchases[purchases.length - 1].to;
  const { bx } = frame;
  const tick = 0.7;
  return {
    sales: `M${pt(start)} ${forward(sales)}`,
    purchases: `M${pt(start)} ${forward(purchases)}`,
    band: `M${pt(start)} ${forward(sales)} L${pt(purchasesEnd)} ${backward(purchases)} Z`,
    bracket: `M${r(bx - tick)} ${r(salesEnd[1])}H${r(bx)}V${r(purchasesEnd[1])}H${r(bx - tick)}`,
    salesEnd,
    purchasesEnd,
  };
}

const GRID = [0.25, 0.5, 0.75];

function Plot({ frame, c, className }: { frame: Frame; c: ReturnType<typeof chart>; className: string }) {
  return (
    <svg className={`v3-psa-plot ${className}`} viewBox={`0 0 ${frame.w} ${frame.h}`} fill="none">
      <defs>
        <linearGradient id={`v3-psa-band-${className}`} x1={frame.x0} x2={frame.x1} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#12a37f" stopOpacity="0.02" />
          <stop offset="1" stopColor="#12a37f" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {GRID.map((share) => {
        const y = r(frame.y1 - share * (frame.y1 - frame.y0));
        return <line key={share} className="v3-psa-grid" x1={frame.x0} x2={frame.x1} y1={y} y2={y} />;
      })}
      <line className="v3-psa-base" x1={frame.x0} x2={frame.x1} y1={frame.y1} y2={frame.y1} />
      <g className="v3-psa-draw">
        <path className="v3-psa-band" d={c.band} fill={`url(#v3-psa-band-${className})`} />
        <path className="v3-psa-line v3-psa-line--purchases" d={c.purchases} />
        <path className="v3-psa-line v3-psa-line--sales" d={c.sales} />
      </g>
      <path className="v3-psa-bracket" d={c.bracket} />
      <circle className="v3-psa-end v3-psa-end--purchases" cx={r(c.purchasesEnd[0])} cy={r(c.purchasesEnd[1])} r={0.42} />
      <circle className="v3-psa-end v3-psa-end--sales" cx={r(c.salesEnd[0])} cy={r(c.salesEnd[1])} r={0.42} />
    </svg>
  );
}

/** One digit of the gap that rolls from 0 to its value when the scene arrives. */
function Roll({ digit, index }: { digit: number; index: number }) {
  return (
    <span className="v3-psa-roll" style={vars({ "--v": digit, "--r": index })}>
      <span className="v3-psa-roll__strip">
        {Array.from({ length: 10 }, (_, value) => (
          <span key={value}>{value}</span>
        ))}
      </span>
    </span>
  );
}

/**
 * «Ventas», «Dos curvas, una brecha»: what you sold this month (from the SII and your till) and what you
 * bought, as two running totals on one sheet. The space between them fills in, and the bracket at the end
 * measures it: the gap between sales and purchases, in millions.
 */
export function SalesModuleScene({ data }: SceneProps) {
  const sold = amount(data.sales.kpis[0].value);
  const bought = amount(data.bi.metrics[1].value);
  const millions = ((sold - bought) / 1_000_000).toFixed(1).replace(".", ",");
  const wide = chart(sold, bought, WIDE);
  const narrow = chart(sold, bought, NARROW);

  return (
    <div className="v3-psa">
      <Sheet name="psa-chart" mirror>
        <div
          className="v3-psa-sheet"
          style={vars({
            "--sw": r(wide.salesEnd[1]),
            "--pw": r(wide.purchasesEnd[1]),
            "--sn": r(narrow.salesEnd[1]),
          })}
        >
          <Plot frame={WIDE} c={wide} className="is-wide" />
          <Plot frame={NARROW} c={narrow} className="is-narrow" />

          <p className="v3-psa-sources">
            <span className="v3-psa-mark v3-psa-mark--sii">SII</span>
            <span className="v3-psa-mark v3-psa-mark--pos">
              <Store />
            </span>
          </p>

          <p className="v3-psa-legend">
            <span className="is-sales">Ventas</span>
            <span className="is-purchases">Compras</span>
          </p>

          <p className="v3-psa-hero">
            <span className="v3-psa-hero__k">Brecha</span>
            <b className="v3-psa-hero__v">
              <span>$</span>
              {millions.split("").map((char, index) =>
                char === "," ? <span key={index}>,</span> : <Roll key={index} digit={Number(char)} index={index} />,
              )}
            </b>
            <span className="v3-psa-hero__u">millones</span>
          </p>

          <p className="v3-psa-axis">Diciembre</p>
        </div>
      </Sheet>
    </div>
  );
}
