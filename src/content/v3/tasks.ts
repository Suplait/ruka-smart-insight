import { clp } from "@/components/v3/ui/v3Format";
import { V3_HERO_PRICE_LINE, V3_HERO_RECEPTION_LINE, buildV3Hero } from "@/content/v3/hero";
import { V3_DEFAULT_INDUSTRY, V3_INDUSTRIES, type V3Industry } from "@/content/v3/industries";
import type { V3Objective } from "@/utils/v3Onboarding";

/**
 * Copy of the tasks section. Labels, agents, promises, steps and limits of the six tasks come from `portal.ts`;
 * this file only adds what the landing decides: the order, the contextual link of each task (SEO spec §6) and
 * the example data the scenes draw.
 */
export const v3Tasks = {
  id: "tareas",
  title: "Un agente de IA en cada tarea de tus compras.",
  lead: "El agente prepara el trabajo. Tú decides.",
  tablist: "Tareas de tus compras",
  start: "Empezar por esta tarea",
} as const;

/** The order in which an invoice lives: it arrives, is sorted, checked, received, costed and paid. */
export const V3_TASK_ORDER: readonly V3Objective[] = ["purchases", "supplies", "prices", "reception", "recipes", "payments"];

/** SEO spec §6: one body link per task, a real `<a href>` to the product page that goes deeper. */
export const V3_TASK_LINKS: Record<V3Objective, { label: string; href: string }> = {
  purchases: { label: "Registro de compras", href: "/productos/registro-de-compras" },
  supplies: { label: "Registro de compras", href: "/productos/registro-de-compras" },
  prices: { label: "Costos y margen", href: "/productos/panel-control" },
  reception: { label: "Conciliación automática", href: "/productos/conciliacion-automatica" },
  recipes: { label: "Costos y margen", href: "/productos/panel-control" },
  payments: { label: "Cuentas por pagar", href: "/productos/cuentas-por-pagar" },
};

const VAT_RATE = 0.19;
const pct = (value: number) => `${value.toFixed(1).replace(".", ",")}%`;

/**
 * The example data the six scenes draw, for one industry. Every figure is computed from the seed, so it adds up:
 * the invoice is the hero's, the price case is its first line, the short delivery its fourth, and the margin
 * of the cost card is the price without VAT minus the cost.
 */
export function buildV3TaskScenes(industry: V3Industry) {
  const seed = V3_INDUSTRIES[industry];
  const hero = buildV3Hero(industry);
  const [vendorA, vendorB, vendorC] = seed.vendors;
  const priceLine = seed.hero.lines[V3_HERO_PRICE_LINE];
  const receptionLine = seed.hero.lines[V3_HERO_RECEPTION_LINE];

  const aliases = seed.supplies.aliases.map((alias) => ({
    ...alias,
    priceLabel: clp(alias.price),
    unitPrice: Math.round(alias.price / alias.unitsPerPack),
    unitPriceLabel: clp(Math.round(alias.price / alias.unitsPerPack)),
  }));
  const cheapest = aliases.reduce((best, alias) => (alias.unitPrice < best.unitPrice ? alias : best));
  const dearest = aliases.reduce((worst, alias) => (alias.unitPrice > worst.unitPrice ? alias : worst));

  const net = seed.costs.price / (1 + VAT_RATE);
  const margin = net - seed.costs.cost;

  return {
    seed,
    invoice: {
      folio: hero.invoice.folio,
      issuer: hero.invoice.issuer,
      issuerRut: hero.invoice.issuerRut,
      receiver: hero.invoice.receiver,
      receiverRut: hero.invoice.receiverRut,
      issued: hero.invoice.issued,
      due: hero.invoice.due,
      total: hero.invoice.total,
    },
    /** «Facturas de compra»: Documento · Proveedor / empresa · Vence · Total · Pago. */
    purchases: [
      { folio: hero.invoice.folio, vendor: hero.invoice.issuer, due: "14-01-2027", total: hero.invoice.total },
      { folio: "90117", vendor: vendorA, due: "14-12-2026", total: "$221.102" },
      { folio: "15820", vendor: vendorB, due: "16-12-2026", total: "$181.475" },
      { folio: "3398", vendor: vendorC, due: "27-12-2026", total: "$531.930" },
    ],
    /** Three suppliers, three names for one product, and the master product that gathers them. */
    supplies: {
      word: seed.supplyWord,
      wordPlural: seed.supplyWordPlural,
      master: seed.supplies.master,
      unit: seed.supplies.unit,
      aliases,
      cheapestVendor: cheapest.vendor,
      cheapestUnitPrice: cheapest.unitPriceLabel,
      spread: `${Math.round((dearest.unitPrice / cheapest.unitPrice - 1) * 100)}%`,
    },
    prices: {
      product: priceLine.name,
      incident: "Incidencia #12",
      agreed: hero.invoice.price.agreed,
      invoiced: hero.invoice.price.billed,
      difference: clp((priceLine.price - seed.hero.agreedPrice) * priceLine.qty),
      tag: hero.invoice.price.tag,
    },
    reception: {
      product: receptionLine.name,
      expected: `${receptionLine.qty} UN`,
      received: String(seed.hero.receivedUnits),
      receivedLabel: `${seed.hero.receivedUnits} UN`,
      missing: hero.invoice.reception.tag,
      by: "Camila Rojas · 17-12-2026",
    },
    costs: {
      name: seed.costs.name,
      kind: seed.costs.kind,
      cost: clp(seed.costs.cost),
      price: clp(seed.costs.price),
      margin: clp(Math.round(margin)),
      marginNote: `${pct((margin / net) * 100)} sobre venta neta`,
      costShare: pct((seed.costs.cost / net) * 100),
      costShareLabel: seed.costs.costShareLabel,
      target: `Meta margen: ${pct(seed.costs.targetMargin)}`,
      basis: seed.costs.basis,
      axis: seed.costs.axis.map(clp),
    },
    payments: {
      rows: [
        { folio: "48090", vendor: hero.invoice.issuer, due: "09-12-2026", balance: "$224.910", checked: true, overdue: true },
        { folio: "90117", vendor: vendorA, due: "14-12-2026", balance: "$221.102", checked: true, overdue: true },
        { folio: "15820", vendor: vendorB, due: "16-12-2026", balance: "$181.475", checked: true, overdue: true },
        { folio: "15944", vendor: vendorB, due: "17-12-2026", balance: "$63.546", checked: false, overdue: false },
      ],
      count: "3",
      total: "$627.487",
      summary: "3 facturas · 3 proveedores",
    },
  };
}

export type V3TaskScenesData = ReturnType<typeof buildV3TaskScenes>;

/** The scenes the server renders. */
export const v3TaskScenes = buildV3TaskScenes(V3_DEFAULT_INDUSTRY);
