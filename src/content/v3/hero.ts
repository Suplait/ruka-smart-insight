import { clp } from "@/components/v3/ui/v3Format";
import { V3_DEFAULT_INDUSTRY, V3_INDUSTRIES, type V3Industry } from "@/content/v3/industries";

/**
 * Hero of /v3 «La factura bajo la luz»: the copy and the example invoice the agents work on.
 * Every figure is computed here from the lines, so the sheet always adds up:
 * lines → net → VAT 19% → total → the bank payroll.
 */
export const v3Hero = {
  /** One text node in the DOM: «Agentes de IA que cuidan el margen de tu negocio.» */
  titleLead: "Agentes de IA que cuidan ",
  titleAccent: "el margen de tu negocio.",
  lead: "Ruka cruza tus ventas, facturas del SII, inventario y costos. Te avisa si sube un precio, falta mercadería o baja tu margen, y deja los pagos listos para tu aprobación.",
  /** «+300 empresas» is the figure this site already publishes. */
  proof: "Más de 300 empresas operan con Ruka: retail, restaurantes, hoteles y más.",
  example: "Negocio de ejemplo",
} as const;

const VAT_RATE = 0.19;

/** The line billed above the agreed price, and the line that arrived short. */
export const V3_HERO_PRICE_LINE = 0;
export const V3_HERO_RECEPTION_LINE = 3;

export type V3HeroLine = { name: string; supply: string; qty: string; price: string; total: string };

/**
 * The invoice of one industry's example business, with every figure computed from its seed:
 * lines → net → VAT 19% → total, the price finding, the short delivery, the cost card and the bank payroll.
 * The payroll gathers invoices that are free to pay: the invoice of the scene is held by its price difference.
 */
export function buildV3Hero(industry: V3Industry) {
  const seed = V3_INDUSTRIES[industry];
  const { hero } = seed;
  const net = hero.lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  const vat = Math.round(net * VAT_RATE);
  const billedPrice = hero.lines[V3_HERO_PRICE_LINE].price;
  const billedUnits = hero.lines[V3_HERO_RECEPTION_LINE].qty;
  const rise = `+${Math.round((billedPrice / hero.agreedPrice - 1) * 100)}%`;

  const lines: readonly V3HeroLine[] = hero.lines.map((line) => ({
    name: line.name,
    supply: line.supply,
    qty: `${line.qty},00`,
    price: clp(line.price),
    total: clp(line.qty * line.price),
  }));

  const invoice = {
    issuer: hero.issuer,
    issuerRut: hero.issuerRut,
    receiver: seed.company,
    receiverRut: seed.companyRut,
    folio: hero.folio,
    issued: "15-12-2026",
    due: "14-01-2027",
    net: clp(net),
    vat: clp(vat),
    total: clp(net + vat),
    price: {
      tag: `${rise} sobre tu acuerdo`,
      agreed: clp(hero.agreedPrice),
      billed: clp(billedPrice),
    },
    reception: {
      tag: `Faltan ${billedUnits - hero.receivedUnits} UN`,
      billed: `${billedUnits} UN`,
      received: `${hero.receivedUnits} UN`,
    },
    /** The cost the invoice leaves on the master product of its first line: billed unit price against the agreed one. */
    cost: {
      label: seed.supplyWord,
      supply: hero.lines[V3_HERO_PRICE_LINE].supply,
      unitLabel: "Costo / UN",
      value: clp(billedPrice),
      previousLabel: "Acordado",
      previous: clp(hero.agreedPrice),
      change: rise,
    },
  };

  const payroll = {
    title: "Nómina",
    bank: "Banco de Chile",
    rows: hero.payroll.map((row) => ({ supplier: row.supplier, folio: row.folio, amount: clp(row.amount) })),
    totalLabel: "Total a transferir",
    total: clp(hero.payroll.reduce((sum, row) => sum + row.amount, 0)),
    file: "Archivo para el banco",
    note: "Pagas tú, en tu banco.",
  };

  return { lines, invoice, payroll };
}

export type V3HeroData = ReturnType<typeof buildV3Hero>;

const DEFAULT_HERO = buildV3Hero(V3_DEFAULT_INDUSTRY);
/** The example the server renders. */
export const v3HeroLines = DEFAULT_HERO.lines;
export const v3HeroInvoice = DEFAULT_HERO.invoice;
export const v3HeroPayroll = DEFAULT_HERO.payroll;

export type V3HeroStage = { agent: string; label: string };

/** The scroll scene: who works the invoice, in order, and what is left done. */
export const v3HeroStages: readonly V3HeroStage[] = [
  { agent: "Agente de facturas", label: "Llega del SII" },
  { agent: "Agente de insumos", label: "Producto agrupado" },
  { agent: "Agente de precios", label: "Precio revisado" },
  { agent: "Agente de recepción", label: "Recepción registrada" },
  { agent: "Agente de costos", label: "Costo calculado" },
  { agent: "Agente de pagos", label: "Nómina para tu banco" },
];

export type V3HeroTone = "idle" | "warn" | "danger";
export type V3HeroChip = { label: string; tone: V3HeroTone; lock?: boolean };

const pending: V3HeroChip = { label: "Pendiente", tone: "idle" };
const toReview: V3HeroChip = { label: "Por revisar", tone: "warn" };
const differences: V3HeroChip = { label: "Diferencias", tone: "warn" };
const toPay: V3HeroChip = { label: "Por pagar", tone: "warn" };
const held: V3HeroChip = { label: "Pago retenido por precios", tone: "danger", lock: true };

/**
 * The product's «Revisión · Recepción · Pago» panel at the foot of the invoice. `byStep[n]` is the chip shown
 * at stage n (0 = the hero at rest, 1–6 = the stages). A difference holds the payment of the whole invoice,
 * so it stays held to the end: resolving it is your decision.
 */
export const v3HeroStatus: readonly { label: string; chips: readonly V3HeroChip[]; byStep: readonly number[] }[] = [
  { label: "Revisión", chips: [pending, toReview], byStep: [1, 0, 0, 1, 1, 1, 1] },
  { label: "Recepción", chips: [pending, differences], byStep: [1, 0, 0, 0, 1, 1, 1] },
  { label: "Pago", chips: [toPay, held], byStep: [1, 0, 0, 1, 1, 1, 1] },
];

export const V3_HERO_ARRIVAL = "Recibida desde el SII";
