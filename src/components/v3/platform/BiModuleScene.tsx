import { ArrowUpRight, FileSpreadsheet, Mail } from "lucide-react";
import { Sheet, smooth, vars, type SceneProps } from "@/components/v3/platform/platformParts";
import "@/styles/v3/plat-bi.css";

/** A figure the content prints («$9.874.500», «40,8%»), read back as a number. */
const amount = (label: string) => Number(label.replace(/[^\d,-]/g, "").replace(",", "."));

/** «Harina sin polvos», «Detergente líquido 3 L» → the words before the first size: «Detergente líquido». */
const shortName = (supply: string) => {
  const words = supply.split(" ");
  const cut = words.findIndex((word) => /\d/.test(word));
  return (cut > 0 ? words.slice(0, cut) : words).join(" ");
};

const pctLabel = (value: number) => `+${(Number.isInteger(value) ? String(value) : value.toFixed(1)).replace(".", ",")}%`;

/*
 * «Compra vs Venta», drawn in a 320 × 100 box (y grows down). Sales follow a month that climbs; purchases are
 * the same days times the share of «Presión de margen»: the band of sales left above purchases is the margin.
 */
const SALES = [46, 57, 51, 65, 59, 73, 66, 86, 80];
const X = (index: number) => index * 40;
const under = (line: string) => `${line} L320 100 L0 100 Z`;

function Trend({ share }: { share: number }) {
  const sales = SALES.map((h, index) => [X(index), 100 - h] as const);
  const purchases = SALES.map((h, index) => [X(index), Number((100 - h * (share / 100)).toFixed(1))] as const);
  const salesLine = smooth(sales);
  const purchasesLine = smooth(purchases);
  return (
    <svg className="v3-pbi-trend" viewBox="0 8 320 92" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="v3-pbi-sell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4e68eb" stopOpacity="0.32" />
          <stop offset="1" stopColor="#4e68eb" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path className="v3-pbi-trend__area" d={under(salesLine)} fill="url(#v3-pbi-sell)" />
      <path className="v3-pbi-trend__area v3-pbi-trend__area--buy" d={under(purchasesLine)} />
      <path className="v3-pbi-trend__line v3-pbi-trend__line--buy" pathLength={1} d={purchasesLine} vectorEffect="non-scaling-stroke" />
      <path className="v3-pbi-trend__line" pathLength={1} d={salesLine} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * «BI y reportes» — un tablero que te llega. The home dashboard as four tiles on one sheet (presión de margen,
 * Compra vs Venta, top alzas, gasto por cuenta), which drops into an envelope: it arrives by e-mail on Monday
 * at 08:00, with its Excel.
 */
export function BiModuleScene({ data }: SceneProps) {
  const { bi, finance } = data;
  const [salesMetric, purchasesMetric] = bi.metrics;
  const share = (amount(purchasesMetric.value) / amount(salesMetric.value)) * 100;
  const pressure = Math.round(share);

  const risers = bi.risers.map((riser) => ({ name: shortName(riser.supply), pct: amount(riser.change) }));
  const top = Math.max(...risers.map((riser) => riser.pct));

  // Gasto por cuenta: each account's slice of the month's purchases, laid round the donut with a hairline gap.
  const spent = finance.accounts.map((account) => amount(account.spent));
  const total = spent.reduce((sum, value) => sum + value, 0);
  let start = 0;
  const slices = spent.map((value) => {
    const length = (value / total) * 100;
    const slice = { length: Math.max(length - 1.6, 0.6), start };
    start += length;
    return slice;
  });

  return (
    <>
      <div className="v3-pbi-env v3-pbi-env--back" />

      <div className="v3-pbi-lift">
        <Sheet name="pbi-board">
          <div className="v3-pbi-board">
            <div className="v3-pbi-tile v3-pbi-tile--kpi" style={vars({ "--r": 0 })}>
              <p className="v3-pbi-tile__title">Presión de margen</p>
              <p className="v3-pbi-kpi">
                <b>{pressure}%</b>
                <svg className="v3-pbi-ring" viewBox="0 0 36 36" fill="none">
                  <circle className="v3-pbi-ring__track" cx={18} cy={18} r={14} />
                  <circle className="v3-pbi-ring__arc" cx={18} cy={18} r={14} pathLength={100} transform="rotate(-90 18 18)" style={vars({ "--p": share })} />
                </svg>
              </p>
            </div>

            <div className="v3-pbi-tile v3-pbi-tile--trend" style={vars({ "--r": 1 })}>
              <p className="v3-pbi-tile__title">
                <span className="is-buy">Compra</span> vs <span className="is-sell">Venta</span>
              </p>
              <Trend share={share} />
            </div>

            <div className="v3-pbi-tile v3-pbi-tile--rise" style={vars({ "--r": 2 })}>
              <p className="v3-pbi-tile__title">
                Top alzas
                <ArrowUpRight />
              </p>
              <ol className="v3-pbi-rise">
                {risers.map((riser, index) => (
                  <li key={riser.name} style={vars({ "--w": (riser.pct / top) * 100, "--r": index })}>
                    <span className="v3-pbi-rise__name">{riser.name}</span>
                    <b className="v3-pbi-rise__pct">{pctLabel(riser.pct)}</b>
                    <i className="v3-pbi-rise__bar" />
                  </li>
                ))}
              </ol>
            </div>

            <div className="v3-pbi-tile v3-pbi-tile--spend" style={vars({ "--r": 3 })}>
              <p className="v3-pbi-tile__title">Gasto por cuenta</p>
              <svg className="v3-pbi-donut" viewBox="0 0 42 42" fill="none">
                <circle className="v3-pbi-donut__track" cx={21} cy={21} r={15} />
                {slices.map((slice, index) => (
                  <circle
                    key={finance.accounts[index].name}
                    className={`v3-pbi-donut__slice v3-pbi-donut__slice--${index}`}
                    cx={21}
                    cy={21}
                    r={15}
                    pathLength={100}
                    transform="rotate(-90 21 21)"
                    style={vars({ "--l": slice.length, "--s": -slice.start, "--r": index })}
                  />
                ))}
              </svg>
            </div>
          </div>
        </Sheet>
      </div>

      <div className="v3-pbi-env v3-pbi-env--front">
        <span className="v3-pbi-env__mirror" />
        <div className="v3-pbi-env__paper">
          <svg className="v3-pbi-env__folds" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none">
            <path d="M0 0L50 23L100 0" vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="v3-pbi-env__when">
            <span className="v3-pbi-env__icon">
              <Mail />
            </span>
            <b>Lunes 08:00</b>
            <span>· tu correo</span>
          </p>
        </div>
        <span className="v3-pbi-xls">
          <FileSpreadsheet />
          xlsx
        </span>
      </div>
    </>
  );
}
