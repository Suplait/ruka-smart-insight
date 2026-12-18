import { clp } from "@/components/v3/ui/v3Format";

/**
 * Hero of /v3 «La factura bajo la luz»: the copy and the example invoice the agents work on.
 * Every figure is computed here from the lines, so the sheet always adds up:
 * lines → net → VAT 19% → total → the bank payroll.
 */
export const v3Hero = {
  /** One text node in the DOM: «Ruka: agentes de IA para tus compras.» */
  titleLead: "Ruka: agentes de IA para ",
  titleAccent: "tus compras.",
  lead: "Ruka trae tus facturas de compra desde el SII, revisa precios y recepciones, calcula tus costos y arma la nómina para tu banco. Tú decides.",
  /** «+300 empresas» is the figure this site already publishes. */
  proof: "Más de 300 empresas operan con Ruka",
  example: "Negocio de ejemplo",
} as const;

type LineSeed = {
  name: string;
  /** Master supply the line is linked to. */
  supply: string;
  qty: number;
  price: number;
};

const LINE_SEEDS: readonly LineSeed[] = [
  { name: "Harina panadera sin polvos 25 kg", supply: "Harina sin polvos", qty: 8, price: 18_900 },
  { name: "Azúcar granulada 25 kg", supply: "Azúcar granulada", qty: 4, price: 21_500 },
  { name: "Mantequilla sin sal 10 kg", supply: "Mantequilla sin sal", qty: 4, price: 28_900 },
  { name: "Aceite vegetal 5 L", supply: "Aceite vegetal", qty: 10, price: 9_550 },
];

const VAT_RATE = 0.19;
const NET = LINE_SEEDS.reduce((sum, line) => sum + line.qty * line.price, 0);
const VAT = Math.round(NET * VAT_RATE);
const TOTAL = NET + VAT;

export type V3HeroLine = { name: string; supply: string; qty: string; price: string; total: string };

export const v3HeroLines: readonly V3HeroLine[] = LINE_SEEDS.map((line) => ({
  name: line.name,
  supply: line.supply,
  qty: `${line.qty},00`,
  price: clp(line.price),
  total: clp(line.qty * line.price),
}));

/** The line billed above the agreed price, and the line that arrived short. */
export const V3_HERO_PRICE_LINE = 0;
export const V3_HERO_RECEPTION_LINE = 3;

const AGREED_PRICE = 16_875;
const BILLED_PRICE = LINE_SEEDS[V3_HERO_PRICE_LINE].price;
const BILLED_UNITS = LINE_SEEDS[V3_HERO_RECEPTION_LINE].qty;
const RECEIVED_UNITS = 8;

export const v3HeroInvoice = {
  issuer: "Distribuidora Andina Ltda.",
  issuerRut: "77215340-6",
  receiver: "Los Aromos SpA",
  receiverRut: "76482915-8",
  folio: "48213",
  issued: "15-12-2026",
  due: "14-01-2027",
  net: clp(NET),
  vat: clp(VAT),
  total: clp(TOTAL),
  price: {
    tag: `+${Math.round((BILLED_PRICE / AGREED_PRICE - 1) * 100)}% sobre tu acuerdo`,
    agreed: clp(AGREED_PRICE),
    billed: clp(BILLED_PRICE),
  },
  reception: {
    tag: `Faltan ${BILLED_UNITS - RECEIVED_UNITS} UN`,
    billed: `${BILLED_UNITS} UN`,
    received: `${RECEIVED_UNITS} UN`,
  },
  /** The cost the invoice leaves on the supply of its first line: the billed unit price against the previous one. */
  cost: {
    label: "Insumo",
    supply: LINE_SEEDS[V3_HERO_PRICE_LINE].supply,
    unitLabel: "Costo / UN",
    value: clp(BILLED_PRICE),
    previousLabel: "Anterior",
    previous: clp(AGREED_PRICE),
    change: `+${Math.round((BILLED_PRICE / AGREED_PRICE - 1) * 100)}%`,
  },
} as const;

/**
 * The payroll gathers invoices that are free to pay. The invoice of the scene is not among them: its price
 * difference holds its payment until you resolve it.
 */
const PAYROLL_SEEDS = [
  { supplier: "Tostadores del Maule SpA", folio: "3304", amount: 531_930 },
  { supplier: "Lácteos del Sur S.A.", folio: "90117", amount: 221_102 },
  { supplier: "Verduras La Vega SpA", folio: "15820", amount: 181_475 },
];

export const v3HeroPayroll = {
  title: "Nómina",
  bank: "Banco de Chile",
  rows: PAYROLL_SEEDS.map((row) => ({ supplier: row.supplier, folio: row.folio, amount: clp(row.amount) })),
  totalLabel: "Total a transferir",
  total: clp(PAYROLL_SEEDS.reduce((sum, row) => sum + row.amount, 0)),
  file: "Archivo para el banco",
  note: "Pagas tú, en tu banco.",
} as const;

export type V3HeroStage = { agent: string; label: string };

/** The scroll scene: who works the invoice, in order, and what is left done. */
export const v3HeroStages: readonly V3HeroStage[] = [
  { agent: "Agente de facturas", label: "Llega del SII" },
  { agent: "Agente de insumos", label: "Insumo reconocido" },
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
