import { Check, ChevronUp, Clock, Lock, Minus, Plus, TrendingUp, Truck, X } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { V3_EXAMPLE_LABELS } from "@/content/v3/portal";
import { v3TaskScenes } from "@/content/v3/tasks";
import { cn } from "@/lib/utils";
import type { V3Objective } from "@/utils/v3Onboarding";

/** Typed CSS custom properties of the scenes: `--d` staggers a sheet, `--r` a row inside it. */
const vars = (values: Record<`--${string}`, number>) => values as CSSProperties;

type SheetProps = {
  /** Geometry hook: `.v3-tasks-sheet--<name>` places the sheet on the canvas. */
  name: string;
  /** Position in the entrance of the scene: 0 arrives first. */
  order?: number;
  /** The sheet that touches the floor carries the reflection. */
  mirror?: boolean;
  children: ReactNode;
};

/** A sheet of paper with real thickness, floating in the scene. Everything the product shows lives on one. */
function Sheet({ name, order = 0, mirror = false, children }: SheetProps) {
  return (
    <div className={`v3-tasks-sheet v3-tasks-sheet--${name}`} style={vars({ "--d": order })}>
      {mirror ? <span className="v3-tasks-sheet__mirror" /> : null}
      <div className="v3-tasks-sheet__paper">{children}</div>
    </div>
  );
}

type ChipProps = { tone?: "neutral" | "warn" | "danger" | "ok"; dot?: boolean; children: ReactNode };

/** Status chip of the app, sized in the unit of the scene. */
function Chip({ tone = "neutral", dot = true, children }: ChipProps) {
  return (
    <span className={cn("v3-tasks-chip", tone !== "neutral" && `v3-tasks-chip--${tone}`)}>
      {dot ? <i /> : null}
      {children}
    </span>
  );
}

function Checkbox({ checked }: { checked: boolean }) {
  return <span className={cn("v3-tasks-check", checked && "is-checked")}>{checked ? <Check strokeWidth={3.5} /> : null}</span>;
}

/** «Facturas de compra»: the invoices the agent brought, and the one on top, open. */
function PurchasesScene() {
  const { invoice, purchases } = v3TaskScenes;
  return (
    <>
      <Sheet name="purchases-list">
        <div className="v3-tasks-pad">
          <p className="v3-tasks-title">Facturas de compra</p>
          <p className="v3-tasks-sub">Revisa, recepciona y organiza tus documentos de compra.</p>
        </div>
        <div className="v3-tasks-table v3-tasks-table--purchases">
          <div className="v3-tasks-tr v3-tasks-tr--head">
            <span>Documento</span>
            <span>Proveedor / empresa</span>
            <span className="v3-tasks-wide">Vence</span>
            <span className="is-num">Total</span>
            <span>Pago</span>
          </div>
          {purchases.map((row, index) => (
            <div key={row.folio} className="v3-tasks-tr v3-tasks-settle" style={vars({ "--r": index })}>
              <span className="v3-tasks-link">{row.folio}</span>
              <span className="v3-tasks-stack">
                <b>{row.vendor}</b>
                <small>{invoice.receiver}</small>
              </span>
              <span className="v3-tasks-wide">{row.due}</span>
              <span className="is-num is-strong">{row.total}</span>
              <span>
                <Chip tone="warn">Por pagar</Chip>
              </span>
            </div>
          ))}
        </div>
      </Sheet>
      <Sheet name="purchases-invoice" order={2} mirror>
        <div className="v3-tasks-invoice">
          <div className="v3-tasks-invoice__parties">
            <div className="v3-tasks-stack">
              <span className="v3-tasks-k">Emisor</span>
              <b className="v3-tasks-link v3-tasks-invoice__name">{invoice.issuer}</b>
              <span>RUT {invoice.issuerRut}</span>
            </div>
            <div className="v3-tasks-stack v3-tasks-wide">
              <span className="v3-tasks-k">Receptor</span>
              <b className="v3-tasks-invoice__name">{invoice.receiver}</b>
              <span>RUT {invoice.receiverRut}</span>
            </div>
          </div>
          <div className="v3-tasks-sii">
            <span>R.U.T. {invoice.issuerRut}</span>
            <strong>FACTURA ELECTRÓNICA</strong>
            <b>Nº {invoice.folio}</b>
          </div>
          <div className="v3-tasks-invoice__meta">
            <span>
              <span className="v3-tasks-k">Emisión</span> {invoice.issued}
            </span>
            <span>
              <span className="v3-tasks-k">Vencimiento</span> {invoice.due}
            </span>
            <span className="v3-tasks-wide">
              <span className="v3-tasks-k">Acuse SII</span>{" "}
              <Chip tone="warn" dot={false}>
                <Clock />
                Sin fecha de acuse
              </Chip>
            </span>
          </div>
          <div className="v3-tasks-invoice__total">
            <span className="v3-tasks-k">Total documento</span>
            <b className="v3-tasks-figure v3-tasks-settle">{invoice.total}</b>
            <Chip tone="warn" dot={false}>
              Por pagar
            </Chip>
          </div>
        </div>
      </Sheet>
    </>
  );
}

/** Two purchases with different names and the master supply that gathers them. */
function SuppliesScene() {
  const { lines, supply } = v3TaskScenes.supplies;
  return (
    <>
      {lines.map((line, index) => (
        <Sheet key={line.name} name={index === 0 ? "supplies-a" : "supplies-b"} order={index}>
          <p className="v3-tasks-source">{line.source}</p>
          <div className="v3-tasks-line">
            <div className="v3-tasks-line__head">
              <b>{line.name}</b>
              <span>
                <span className="v3-tasks-k">Total neto</span> <b className="v3-tasks-amount">{line.total}</b>
              </span>
            </div>
            <div className="v3-tasks-line__grid">
              <span className="v3-tasks-stack">
                <span className="v3-tasks-k">Cantidad / unidad</span>
                <span>
                  {line.qty} <u>Unidad</u>
                </span>
              </span>
              <span className="v3-tasks-stack">
                <span className="v3-tasks-k">Precio sin ajustes</span>
                <span>{line.price}</span>
              </span>
            </div>
          </div>
          <div className="v3-tasks-line__foot">
            <span className="v3-tasks-k">Insumo</span>
            <span className="v3-tasks-link v3-tasks-settle">{supply.name}</span>
          </div>
        </Sheet>
      ))}
      <Sheet name="supplies-master" order={3} mirror>
        <div className="v3-tasks-pad">
          <p className="v3-tasks-title">Insumos maestros</p>
        </div>
        <div className="v3-tasks-table v3-tasks-table--supplies">
          <div className="v3-tasks-tr v3-tasks-tr--head">
            <span>Insumo</span>
            <span className="v3-tasks-wide">Unidad base</span>
            <span className="is-num">Ítems</span>
            <span className="is-num">Proveedores</span>
            <span className="is-num">Último precio</span>
          </div>
          <div className="v3-tasks-tr">
            <span className="v3-tasks-link is-strong">{supply.name}</span>
            <span className="v3-tasks-wide">{supply.unit}</span>
            <span className="is-num">{supply.items}</span>
            <span className="is-num">{supply.vendors}</span>
            <span className="is-num is-strong">{supply.lastPrice}</span>
          </div>
        </div>
      </Sheet>
    </>
  );
}

/** «Control de precios»: the line that broke the agreement and the hold it puts on the invoice. */
function PricesScene() {
  const { prices } = v3TaskScenes;
  return (
    <>
      <Sheet name="prices-case" mirror>
        <div className="v3-tasks-hold">
          <Lock />
          <span className="v3-tasks-stack">
            <b>Pago retenido por precios</b>
            <small>La retención abarca la factura completa, aunque sólo falle una línea.</small>
          </span>
        </div>
        <div className="v3-tasks-pad">
          <p className="v3-tasks-sub">
            Revisión de esta línea <span className="v3-tasks-wide">· {prices.incident}</span>
          </p>
          <p className="v3-tasks-title v3-tasks-title--lg">{prices.product}</p>
          <p className="v3-tasks-chips">
            <Chip tone="warn">Precio mayor al acuerdo</Chip>
            <Chip tone="warn">Por revisar</Chip>
          </p>
          <div className="v3-tasks-card">
            <p className="v3-tasks-card__title">1. Comprueba la diferencia</p>
            <p className="v3-tasks-trend">
              <TrendingUp />
              <b>{prices.difference} más que el acuerdo</b>
            </p>
            <div className="v3-tasks-pair">
              <span className="v3-tasks-stack">
                <span className="v3-tasks-k">Precio pactado por unidad</span>
                <b className="v3-tasks-figure">{prices.agreed}</b>
              </span>
              <span className="v3-tasks-stack">
                <span className="v3-tasks-k">Precio facturado efectivo</span>
                <b className="v3-tasks-figure v3-tasks-settle">{prices.invoiced}</b>
              </span>
            </div>
          </div>
        </div>
      </Sheet>
      <div className="v3-tasks-sheet v3-tasks-sheet--prices-tag" style={vars({ "--d": 4 })}>
        <span className="v3-tasks-tag">
          <i />
          {prices.tag}
        </span>
      </div>
    </>
  );
}

/** «Registrar recepción»: what was invoiced against what arrived. */
function ReceptionScene() {
  const { invoice, reception } = v3TaskScenes;
  return (
    <>
      <Sheet name="reception-form" mirror>
        <div className="v3-tasks-pad v3-tasks-pad--rule">
          <p className="v3-tasks-title">Registrar recepción</p>
          <p className="v3-tasks-sub">
            Folio {invoice.folio} · {invoice.issuer}
          </p>
        </div>
        <div className="v3-tasks-pad">
          <div className="v3-tasks-options">
            <span className="v3-tasks-option v3-tasks-wide">
              <i />
              <span className="v3-tasks-stack">
                <b>Correcta</b>
                <small>Todo llegó según la factura.</small>
              </span>
            </span>
            <span className="v3-tasks-option is-selected">
              <i />
              <span className="v3-tasks-stack">
                <b>Con observaciones</b>
                <small>Hay faltantes, sobrantes u otra diferencia.</small>
              </span>
            </span>
          </div>
          <p className="v3-tasks-card__title">Revisa lo que llegó</p>
          <div className="v3-tasks-received">
            <span className="v3-tasks-stack">
              <b>{reception.product}</b>
              <span>
                <span className="v3-tasks-k">Esperado:</span> <b>{reception.expected}</b>
              </span>
            </span>
            <span className="v3-tasks-stack">
              <span className="v3-tasks-k">Cantidad recibida (UN)</span>
              <span className="v3-tasks-stepper">
                <i>
                  <Minus />
                </i>
                <b className="v3-tasks-settle">{reception.received}</b>
                <i>
                  <Plus />
                </i>
              </span>
              <span className="v3-tasks-missing">{reception.missing}</span>
            </span>
          </div>
        </div>
        <div className="v3-tasks-foot">
          <span>1 producto con diferencias. El pago quedará bloqueado esperando NC.</span>
          <span className="v3-tasks-btn v3-tasks-btn--primary">Guardar diferencias</span>
        </div>
      </Sheet>
      <Sheet name="reception-card" order={3}>
        <div className="v3-tasks-side">
          <div className="v3-tasks-side__head">
            <b>Recepción</b>
            <Chip tone="danger" dot={false}>
              <Truck />
              Diferencias
            </Chip>
          </div>
          <p className="v3-tasks-sub">{reception.by}</p>
          <dl className="v3-tasks-dl">
            <div>
              <dt>Facturado</dt>
              <dd>{reception.expected}</dd>
            </div>
            <div>
              <dt>Recibido</dt>
              <dd className="v3-tasks-settle">{reception.receivedLabel}</dd>
            </div>
          </dl>
        </div>
      </Sheet>
    </>
  );
}

/** Points of the cost chart, in the 320 × 96 box of its path. The cost steps up once, where a purchase got dearer. */
const CHART_DOTS = [
  ...[4, 36, 68, 100, 122, 144, 164].map((x) => ({ x, y: x === 122 ? 51 : 52, up: false })),
  { x: 198, y: 42, up: true },
  ...[230, 260, 290, 316].map((x) => ({ x, y: 42, up: false })),
];

/** «Costeo»: the live calculation of a recipe and the cost of a unit through its purchases. */
function RecipesScene() {
  const { recipes } = v3TaskScenes;
  return (
    <>
      <Sheet name="recipes-live">
        <div className="v3-tasks-pad">
          <div className="v3-tasks-live">
            <span className="v3-tasks-stack">
              <b className="v3-tasks-title">{recipes.name}</b>
              <span className="v3-tasks-sub">Cálculo en vivo</span>
            </span>
            <Chip tone="ok">Rentable</Chip>
          </div>
          <div className="v3-tasks-metrics">
            <span className="v3-tasks-stack">
              <span className="v3-tasks-k">Costo por Unidad</span>
              <b className="v3-tasks-figure v3-tasks-settle">{recipes.cost}</b>
              <small>Costo completo</small>
            </span>
            <span className="v3-tasks-stack">
              <span className="v3-tasks-k">Precio de venta bruto</span>
              <b className="v3-tasks-figure">{recipes.price}</b>
              <small>Por Unidad · IVA incluido</small>
            </span>
            <span className="v3-tasks-stack">
              <span className="v3-tasks-k">Margen</span>
              <b className="v3-tasks-figure v3-tasks-settle">{recipes.margin}</b>
              <small>{recipes.marginNote}</small>
            </span>
            <span className="v3-tasks-stack">
              <span className="v3-tasks-k">Food cost</span>
              <b className="v3-tasks-figure">{recipes.foodCost}</b>
              <small>{recipes.target}</small>
            </span>
          </div>
        </div>
      </Sheet>
      <Sheet name="recipes-chart" order={2} mirror>
        <div className="v3-tasks-pad">
          <div className="v3-tasks-live">
            <span className="v3-tasks-stack">
              <b>Costo por Unidad</b>
              <span className="v3-tasks-sub">Calculado con la receta actual · 17 puntos</span>
            </span>
            <span className="v3-tasks-seg v3-tasks-wide">
              <b>Costo</b>
              <span>Margen</span>
            </span>
          </div>
          <div className="v3-tasks-chart">
            <span className="v3-tasks-chart__axis">
              <span>$1.100</span>
              <span>$1.000</span>
              <span>$900</span>
            </span>
            <span className="v3-tasks-chart__plot">
              <svg viewBox="0 0 320 96" fill="none" preserveAspectRatio="none">
                <path className="v3-tasks-chart__grid" d="M0 8h320M0 48h320M0 88h320" />
                <path className="v3-tasks-chart__line" pathLength={1} d="M4 52h96l22-1 22 1h20" />
                <path className="v3-tasks-chart__line v3-tasks-chart__line--up" pathLength={1} d="M164 52c16 0 18-10 34-10" />
                <path className="v3-tasks-chart__line v3-tasks-chart__line--late" pathLength={1} d="M198 42h118" />
              </svg>
              {CHART_DOTS.map((dot, index) => (
                <i key={dot.x} className={cn("v3-tasks-settle", dot.up && "is-up")} style={{ left: `${dot.x / 3.2}%`, top: `${dot.y / 0.96}%`, ...vars({ "--r": index + 4 }) }} />
              ))}
            </span>
          </div>
        </div>
      </Sheet>
    </>
  );
}

/** «Cuentas por pagar»: the selection, its bar, and the review that ends in the file for the bank. */
function PaymentsScene() {
  const { payments } = v3TaskScenes;
  return (
    <>
      <Sheet name="payments-list">
        <div className="v3-tasks-table v3-tasks-table--payments">
          <div className="v3-tasks-tr v3-tasks-tr--head">
            <span>
              <Checkbox checked={false} />
            </span>
            <span>Folio</span>
            <span>Proveedor</span>
            <span className="v3-tasks-wide">Vence</span>
            <span className="is-num">Saldo</span>
            <span>Estado</span>
          </div>
          {payments.rows.map((row, index) => (
            <div key={row.folio} className="v3-tasks-tr" style={vars({ "--r": index })}>
              <span className="v3-tasks-settle">
                <Checkbox checked={row.checked} />
              </span>
              <span className="v3-tasks-link">{row.folio}</span>
              <span className="v3-tasks-link v3-tasks-clip">{row.vendor}</span>
              <span className="v3-tasks-wide">{row.due}</span>
              <span className="is-num">{row.balance}</span>
              <span>{row.overdue ? <Chip tone="danger">Vencida</Chip> : <Chip tone="warn">Por pagar</Chip>}</span>
            </div>
          ))}
        </div>
      </Sheet>
      <Sheet name="payments-bar" order={2}>
        <div className="v3-tasks-fab">
          <b className="v3-tasks-fab__count">{payments.count}</b>
          <span className="v3-tasks-stack v3-tasks-fab__copy">
            <b>Facturas seleccionadas</b>
            <small>Revisar selección</small>
          </span>
          <ChevronUp className="v3-tasks-wide" />
          <span className="v3-tasks-stack v3-tasks-fab__total">
            <small>Total por pagar</small>
            <b className="v3-tasks-settle">{payments.total}</b>
          </span>
          <span className="v3-tasks-btn v3-tasks-btn--primary">
            <Plus />
            Generar nómina
          </span>
          <X className="v3-tasks-wide" />
        </div>
      </Sheet>
      <Sheet name="payments-review" order={4} mirror>
        <div className="v3-tasks-pad">
          <p className="v3-tasks-step">
            <i>3</i>
            <b>Revisa y registra</b>
          </p>
          <span className="v3-tasks-stack">
            <span className="v3-tasks-k">Total a transferir</span>
            <b className="v3-tasks-figure v3-tasks-figure--lg v3-tasks-settle">{payments.total}</b>
            <span>{payments.summary}</span>
          </span>
        </div>
        <div className="v3-tasks-pad v3-tasks-pad--top-rule">
          <p className="v3-tasks-card__title">Archivo para el banco</p>
          <p className="v3-tasks-sub">Descarga la nómina para cargarla en tu banco. Descargar no registra el pago.</p>
        </div>
      </Sheet>
    </>
  );
}

const SCENES: Record<V3Objective, () => JSX.Element> = {
  purchases: PurchasesScene,
  supplies: SuppliesScene,
  prices: PricesScene,
  reception: ReceptionScene,
  recipes: RecipesScene,
  payments: PaymentsScene,
};

/**
 * The scene of a task: the real fragment of Ruka that the task produces, as sheets of paper under the light.
 * Decorative replica (the task is told by its panel): the caller hides it from assistive technology and snippets.
 */
export function TaskScene({ objective }: { objective: V3Objective }) {
  const Scene = SCENES[objective];
  return (
    <div className={`v3-tasks-scene v3-tasks-scene--${objective}`}>
      <div className="v3-tasks-scene__cam">
        <div className="v3-tasks-scene__float">
          <Scene />
        </div>
      </div>
      <p className="v3-tasks-scene__note">{V3_EXAMPLE_LABELS.business}</p>
    </div>
  );
}
