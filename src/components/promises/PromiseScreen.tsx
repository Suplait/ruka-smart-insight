import { V3Badge } from "@/components/v3/ds/V3Surface";
import { V3AppWindow, type V3AppMenuItem } from "@/components/v3/ui/V3Window";
import { promiseCopy, type V3Promise, type V3PromiseExample } from "@/content/v3/promises";

const pesos = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0, useGrouping: true });
const clp = (value: number) => `$${pesos.format(value)}`;
const change = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 1 });
const increase = (before: number, after: number) => `+${change.format(((after - before) / before) * 100)}%`;

const screens: Record<V3PromiseExample["kind"], V3AppMenuItem> = {
  invoices: "Facturas",
  suppliers: "Inicio",
  payable: "Cuentas por pagar",
  increases: "Alertas de precio",
};

type RowProps = { title: string; meta?: string; value: string; note?: string; question?: string };

function Row({ title, meta, value, note, question }: RowProps) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-[var(--app-border)] px-4 py-3 last:border-b-0">
      <span className="min-w-0">
        <span className="block font-semibold leading-snug text-[color:var(--app-strong)]">{title}</span>
        {meta ? <span className="v3-app-meta block">{meta}</span> : null}
        {question ? (
          <span className="mt-1 inline-block rounded-full bg-[var(--app-primary-subtle-bg)] px-2 py-0.5 text-xs font-semibold text-[color:var(--app-primary-subtle-fg)]">
            {question}
          </span>
        ) : null}
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-semibold tabular-nums text-[color:var(--app-strong)]">{value}</span>
        {note ? <span className="v3-app-meta block tabular-nums">{note}</span> : null}
      </span>
    </li>
  );
}

function exampleRows(example: V3PromiseExample): RowProps[] {
  switch (example.kind) {
    case "invoices":
      return example.rows.map((row) => ({ title: row.supplier, meta: `Factura ${row.folio} · ${row.date}`, value: clp(row.total), question: row.question }));
    case "suppliers":
      return example.rows.map((row, index) => ({ title: `${index + 1}. ${row.supplier}`, value: clp(row.total) }));
    case "payable":
      return example.rows.map((row) => ({ title: row.supplier, meta: `Factura ${row.folio} · vence ${row.due}`, value: clp(row.total) }));
    case "increases":
      return example.rows.map((row) => ({ title: row.product, meta: row.supplier, value: increase(row.before, row.after), note: `${clp(row.before)} → ${clp(row.after)}` }));
  }
}

/** What the visitor would see, with invented figures: the same example that the ad shows. */
export function PromiseScreen({ promise }: { promise: V3Promise }) {
  const { example } = promise;
  return (
    <figure className="mx-auto w-full max-w-md">
      <V3AppWindow mobile active={screens[example.kind]} label={`${example.title}. ${promiseCopy.exampleLabel}`}>
        <p className="v3-app-title">{example.title}</p>
        <p className="v3-app-subtitle">{example.subtitle}</p>
        {example.figures.length > 0 ? (
          <div className={example.figures.length > 1 ? "mt-4 grid grid-cols-2 gap-3" : "mt-4 grid gap-3"}>
            {example.figures.map((figure) => (
              <div key={figure.label} className="v3-app-card p-3 sm:p-4">
                <p className="v3-app-label">{figure.label}</p>
                <p className="mt-1 text-lg font-semibold sm:text-xl leading-tight tabular-nums text-[color:var(--app-strong)]">{figure.value}</p>
                <p className="v3-app-meta mt-1">{figure.note}</p>
              </div>
            ))}
          </div>
        ) : null}
        <div className="v3-app-card mt-4 overflow-hidden">
          {example.listTitle ? <p className="v3-app-h2 border-b border-[var(--app-border)] px-4 py-3">{example.listTitle}</p> : null}
          <ul>
            {exampleRows(example).map((row) => (
              <Row key={row.title} {...row} />
            ))}
          </ul>
        </div>
        {example.more ? <p className="v3-app-meta mt-3">{example.more}</p> : null}
      </V3AppWindow>
      <figcaption className="mt-4 flex flex-wrap items-center gap-3">
        <V3Badge>{promiseCopy.exampleLabel}</V3Badge>
        <span className="v3-small text-v3-soft">{promiseCopy.exampleNote}</span>
      </figcaption>
    </figure>
  );
}
