import { clp, count } from "@/components/v3/ui/v3Format";
import { V3_INDUSTRIES, type V3Industry } from "@/content/v3/industries";
import { V3_EXAMPLE_LABELS } from "@/content/v3/portal";

/**
 * Copy of the «plataforma» section: what Ruka brings besides purchases. Every screen name and label of the
 * sheets is the app's own (ruka_v3: workspaces/menu.rb, dashboard/sections/overview, sales, payables aging,
 * theoretical inventories, assistant workspace). The example figures are computed below, so they add up.
 */
export type V3PlatformModule = "sales" | "billing" | "finance" | "bi" | "assistant" | "inventory";

export const V3_PLATFORM_ORDER: readonly V3PlatformModule[] = ["sales", "billing", "finance", "bi", "assistant", "inventory"];

export const v3Platform = {
  id: "plataforma",
  title: "Compras, ventas y finanzas en un mismo lugar.",
  lead: "Ruka también reúne tus ventas, lo que debes y tus reportes, emite tus documentos y tiene un asistente que conoce esos datos.",
  tablist: "Módulos de Ruka",
  example: V3_EXAMPLE_LABELS.business,
} as const;

type V3PlatformFact = { label: string; text: string };

export type V3PlatformCopy = {
  /** Tab label, and the module name over the H3 on phones. */
  tab: string;
  title: string;
  body: string;
  facts: readonly V3PlatformFact[];
  /** An honest limit, said once. */
  note?: string;
  link?: { label: string; href: string };
};

export const V3_PLATFORM_MODULES: Record<V3PlatformModule, V3PlatformCopy> = {
  sales: {
    tab: "Ventas",
    title: "Tus ventas, al lado de tus compras.",
    body: "Ruka trae del SII lo que facturas y, si vendes con caja, tus ventas POS por local y canal. Así ves lo que vendes junto a lo que compras.",
    facts: [
      { label: "Ventas SII", text: "Facturas, notas y boletas emitidas, desde el Registro de Compras y Ventas." },
      { label: "Ventas POS", text: "Venta total, órdenes y ticket promedio, contra el período anterior." },
      { label: "Conexión", text: "Tu POS lo conecta el equipo de Ruka." },
    ],
    link: { label: "Integraciones", href: "/integraciones" },
  },
  billing: {
    tab: "Facturación",
    title: "Emite tus documentos en Ruka.",
    body: "Ruka también es facturador de mercado. Emites facturas, boletas, notas y guías con tu catálogo y tus precios, sin escribirlos de nuevo.",
    facts: [
      { label: "Documentos", text: "Factura, boleta, notas de crédito y débito, guía de despacho, factura de compra y exportación." },
      { label: "Catálogo", text: "Productos, servicios y precios por cliente, listos para cada documento." },
      { label: "Lotes", text: "Sube un archivo y emite varias facturas de una vez." },
    ],
    note: "Para emitir, tu empresa necesita certificado digital, habilitación ante el SII y folios autorizados.",
    link: { label: "Facturación electrónica", href: "/productos/facturacion-electronica" },
  },
  finance: {
    tab: "Finanzas",
    title: "Lo que debes, cuándo vence y en qué cuenta cae.",
    body: "Cuentas por pagar con su antigüedad, historial de pagos y otros gastos. Cada compra queda en su cuenta contable y centro de costo, con presupuesto por cuenta.",
    facts: [
      { label: "Por pagar", text: "Lo que debes por proveedor y tramo de vencimiento." },
      { label: "Bancos", text: "Archivo de pago para 8 bancos, listo para cargar en el tuyo." },
      { label: "Contabilidad", text: "Cuentas contables, centros de costo y varias empresas." },
    ],
    link: { label: "Cuentas por pagar", href: "/productos/cuentas-por-pagar" },
  },
  bi: {
    tab: "BI y reportes",
    title: "Tu negocio en una pantalla, y en tu correo.",
    body: "El inicio cruza compras y ventas, muestra qué subió de precio y explica dónde se fue el gasto. Lo demás lo exportas o lo armas a tu medida.",
    facts: [
      { label: "Inicio", text: "Compra vs venta, presión de margen y alertas que requieren atención." },
      { label: "Reportes", text: "Libro de compras, variación de precios, matriz por centro de costo y pagos." },
      { label: "Paneles", text: "Arma los tuyos y programa su envío por correo." },
    ],
    link: { label: "Panel de control", href: "/productos/panel-control" },
  },
  assistant: {
    tab: "Asistente",
    title: "Pregúntale a tus datos. Tú apruebas los cambios.",
    body: "Vive dentro de Ruka y conoce tu cuenta: pregúntale lo que necesites o pídele un cambio. Lo prepara en el chat y se aplica cuando lo apruebas.",
    facts: [
      { label: "Consulta", text: "Compras, pagos, precios, ventas, inventario, recetas y contabilidad." },
      { label: "Cambios", text: "Te los muestra antes y esperan tu aprobación." },
      { label: "Planillas", text: "Lee el Excel que subes, pide reportes y arma paneles." },
    ],
  },
  inventory: {
    tab: "Inventario teórico",
    title: "Lo que debería haber, contra lo que cuentas.",
    body: "Con tus compras y lo que consume cada venta, Ruka calcula cuánto debería quedar de cada insumo y lo compara con tus conteos.",
    facts: [
      { label: "Esperado", text: "Compras menos el consumo de lo que vendes." },
      { label: "Real", text: "Tus conteos físicos y ajustes, insumo por insumo." },
      { label: "Diferencias", text: "Valorizadas y ordenadas por plata." },
    ],
    note: "Es un potenciador que se activa en tu cuenta. Necesita tus ventas y la relación de cada producto con sus insumos.",
    link: { label: "Stock", href: "/productos/stock" },
  },
};

/* ------------------------------------------------------------------ Example data of the sheets */

type Account = { name: string; spent: number; budget: number };
type StockRow = { supply: string; unit: string; expected: number; actual: number; unitCost: number };

type PlatformSeed = {
  /** Customers that receive the business's invoices (Ventas SII). */
  customers: readonly [string, string, string];
  /** Three invoices and one credit note issued this month, gross. */
  issued: readonly [number, number, number, number];
  /** POS sales of the month, split by the two channels of the business. */
  channels: readonly [string, string];
  pos: { total: number; orders: number; firstChannel: number; firstOrders: number; totalGrowth: number; ordersGrowth: number };
  /** Net purchases of the month by account; their sum is «Compras del mes». */
  accounts: readonly [Account, Account, Account];
  /** Master products whose average unit cost rose, in %. */
  risers: readonly { supply: string; pct: number }[];
  stock: readonly [StockRow, StockRow, StockRow, StockRow];
  /** The change the assistant prepares: an account for two invoices of one supplier. */
  assistant: { account: number; vendor: number; amount: number };
};

const SEEDS: Record<V3Industry, PlatformSeed> = {
  retail: {
    customers: ["Colegio San Andrés SpA", "Constructora Pehuén Ltda.", "Clínica Los Robles S.A."],
    issued: [412_300, 286_450, 198_900, -38_200],
    channels: ["Tienda", "Web"],
    pos: { total: 18_640_200, orders: 2_913, firstChannel: 14_912_160, firstOrders: 2_330, totalGrowth: 8.4, ordersGrowth: 5.1 },
    accounts: [
      { name: "Mercadería", spent: 9_120_000, budget: 12_000_000 },
      { name: "Insumos de aseo", spent: 1_284_600, budget: 1_800_000 },
      { name: "Fletes y despacho", spent: 412_000, budget: 600_000 },
    ],
    risers: [
      { supply: "Detergente líquido 3 L", pct: 12 },
      { supply: "Bolsa de basura 80x110", pct: 6.4 },
      { supply: "Papel higiénico 4 un", pct: 4.1 },
    ],
    stock: [
      { supply: "Detergente líquido 3 L", unit: "Un", expected: 48, actual: 41, unitCost: 4_990 },
      { supply: "Papel higiénico 4 un", unit: "Un", expected: 120, actual: 112, unitCost: 2_350 },
      { supply: "Lavaloza 750 ml", unit: "Un", expected: 64, actual: 66, unitCost: 1_290 },
      { supply: "Bolsa de basura 80x110", unit: "Un", expected: 35, actual: 35, unitCost: 1_650 },
    ],
    assistant: { account: 1, vendor: 0, amount: 184_300 },
  },
  restaurantes: {
    customers: ["Eventos Del Valle SpA", "Cowork Providencia Ltda.", "Agencia Brava SpA"],
    issued: [356_000, 214_200, 148_750, -29_750],
    channels: ["Salón", "Delivery"],
    pos: { total: 9_874_500, orders: 1_642, firstChannel: 7_406_000, firstOrders: 1_198, totalGrowth: 6.8, ordersGrowth: 4.9 },
    accounts: [
      { name: "Materias primas", spent: 2_946_300, budget: 3_800_000 },
      { name: "Bebidas", spent: 812_400, budget: 1_100_000 },
      { name: "Envases y desechables", spent: 268_900, budget: 400_000 },
    ],
    risers: [
      { supply: "Harina sin polvos", pct: 12 },
      { supply: "Mantequilla sin sal", pct: 9.3 },
      { supply: "Aceite vegetal", pct: 5.2 },
    ],
    stock: [
      { supply: "Harina sin polvos", unit: "Kg", expected: 86.5, actual: 79, unitCost: 756 },
      { supply: "Mantequilla sin sal", unit: "Kg", expected: 22, actual: 19.5, unitCost: 2_890 },
      { supply: "Aceite vegetal", unit: "L", expected: 31, actual: 32, unitCost: 1_910 },
      { supply: "Azúcar granulada", unit: "Kg", expected: 40, actual: 40, unitCost: 860 },
    ],
    assistant: { account: 0, vendor: 0, amount: 96_400 },
  },
  hoteles: {
    customers: ["Turismo Austral Ltda.", "Minera Los Andes S.A.", "Congresos Chile SpA"],
    issued: [1_428_000, 986_200, 642_600, -119_000],
    channels: ["Restaurante", "Bar"],
    pos: { total: 24_310_800, orders: 3_102, firstChannel: 15_802_000, firstOrders: 1_910, totalGrowth: 7.2, ordersGrowth: 3.9 },
    accounts: [
      { name: "Alimentos y bebidas", spent: 6_480_200, budget: 8_500_000 },
      { name: "Amenities", spent: 1_126_400, budget: 1_500_000 },
      { name: "Lavandería", spent: 1_894_000, budget: 2_400_000 },
    ],
    risers: [
      { supply: "Toalla de baño 70x140", pct: 12 },
      { supply: "Café en grano", pct: 8.7 },
      { supply: "Shampoo 5 L", pct: 4.4 },
    ],
    stock: [
      { supply: "Café en grano", unit: "Kg", expected: 18, actual: 15.5, unitCost: 16_900 },
      { supply: "Shampoo 5 L", unit: "Un", expected: 9, actual: 8, unitCost: 14_500 },
      { supply: "Toalla de baño 70x140", unit: "Un", expected: 142, actual: 144, unitCost: 8_900 },
      { supply: "Papel higiénico x48", unit: "Un", expected: 12, actual: 12, unitCost: 21_900 },
    ],
    assistant: { account: 1, vendor: 0, amount: 238_000 },
  },
};

/** Fixed example period: the month the page is about (the sheets never read the clock). */
const PERIOD = { from: "01-12-2026", to: "17-12-2026", issued: ["16-12-2026", "12-12-2026", "09-12-2026", "05-12-2026"] } as const;

/** Payables by the first aging buckets of the app (Por vencer · 0-7 · 8-15 · 16-30); 0 prints «—». Same book in every industry. */
const AGING: readonly (readonly [number, number, number, number])[] = [
  [284_620, 0, 0, 0],
  [0, 531_930, 0, 0],
  [140_200, 0, 221_102, 0],
  [0, 181_475, 0, 96_300],
];

export const V3_AGING_BUCKETS = ["Por vencer", "0-7", "8-15", "16-30"] as const;

const pct = (value: number, digits = 1) => `${value.toFixed(digits).replace(".", ",")}%`;
const qty = (value: number) => (Number.isInteger(value) ? count(value) : value.toFixed(1).replace(".", ","));
const signedQty = (value: number) => (value > 0 ? `+${qty(value)}` : value < 0 ? `−${qty(-value)}` : "0");
const signedClp = (value: number) => (value > 0 ? `+${clp(value)}` : clp(value));
const dash = (value: number) => (value === 0 ? "—" : clp(value));

/**
 * The figures every sheet of the section draws, for one industry. Totals are sums of the rows they total,
 * the POS sales of the month are the sales of «Compra vs Venta», and the assistant talks about the account
 * of the budget sheet.
 */
export function buildV3PlatformScenes(industry: V3Industry) {
  const seed = V3_INDUSTRIES[industry];
  const data = SEEDS[industry];
  const vendors = [seed.hero.issuer, ...seed.vendors];

  // Ventas SII
  const docs = data.issued.map((total, index) => ({
    kind: total < 0 ? "Nota de crédito" : "Factura",
    folio: String(index === 3 ? 1207 : 10482 + index),
    customer: data.customers[index === 3 ? 0 : index],
    issued: PERIOD.issued[index],
    total: clp(total),
    negative: total < 0,
  }));
  const invoiced = data.issued.reduce((sum, value) => sum + value, 0);
  const net = Math.round(invoiced / 1.19);

  // Ventas POS
  const { pos } = data;
  const ticket = Math.round(pos.total / pos.orders);
  const ticketGrowth = ((1 + pos.totalGrowth / 100) / (1 + pos.ordersGrowth / 100) - 1) * 100;

  // Compra vs Venta
  const purchases = data.accounts.reduce((sum, account) => sum + account.spent, 0);
  const gap = pos.total - purchases;

  // Antigüedad CxP
  const agingRows = AGING.map((buckets, index) => ({
    vendor: vendors[index],
    cells: buckets.map(dash),
    total: clp(buckets.reduce((sum, value) => sum + value, 0)),
  }));
  const bucketTotals = V3_AGING_BUCKETS.map((_, column) => AGING.reduce((sum, row) => sum + row[column], 0));

  // Inventario teórico
  const stock = [...data.stock]
    .sort((a, b) => Math.abs((b.actual - b.expected) * b.unitCost) - Math.abs((a.actual - a.expected) * a.unitCost))
    .map((row) => {
    const variance = row.actual - row.expected;
    const impact = Math.round(variance * row.unitCost);
    return {
      supply: row.supply,
      unit: row.unit,
      expected: qty(row.expected),
      actual: qty(row.actual),
      variance: signedQty(variance),
      impact: signedClp(impact),
      impactValue: impact,
      status: Math.abs(variance) / row.expected > 0.05 ? "Revisar" : "Listo",
    };
    });
  const stockImpact = stock.reduce((sum, row) => sum + Math.abs(row.impactValue), 0);

  const assistantAccount = data.accounts[data.assistant.account];

  return {
    business: seed.business,
    sales: {
      docs,
      totals: [
        { label: "Total facturado", value: clp(invoiced) },
        { label: "Total neto", value: clp(net) },
        { label: "Total IVA", value: clp(invoiced - net) },
      ],
      period: `KPIs de ventas POS del ${PERIOD.from} al ${PERIOD.to}. Todas las sucursales.`,
      comparison: "Comparación: mismas fechas del año anterior.",
      kpis: [
        { label: "Venta total", value: clp(pos.total), trend: `+${pct(pos.totalGrowth)}` },
        { label: "Órdenes", value: count(pos.orders), trend: `+${pct(pos.ordersGrowth)}` },
        { label: "Ticket promedio", value: clp(ticket), trend: `+${pct(ticketGrowth)}` },
      ],
      channels: [
        { name: data.channels[0], total: clp(pos.firstChannel), orders: count(pos.firstOrders) },
        { name: data.channels[1], total: clp(pos.total - pos.firstChannel), orders: count(pos.orders - pos.firstOrders) },
      ],
    },
    finance: {
      rows: agingRows,
      totals: { cells: bucketTotals.map(dash), total: clp(bucketTotals.reduce((sum, value) => sum + value, 0)) },
      accounts: data.accounts.map((account) => ({
        name: account.name,
        spent: clp(account.spent),
        budget: clp(account.budget),
        /** Spent over budget, in %: the progress of the budget sheet. */
        share: Math.round((account.spent / account.budget) * 100),
        /** Spent over the largest account, in %: the bars of «Compras por cuenta contable» on Inicio. */
        weight: Math.round((account.spent / Math.max(...data.accounts.map((item) => item.spent))) * 100),
      })),
    },
    bi: {
      metrics: [
        { label: "Venta total del mes", value: clp(pos.total), note: `${count(pos.orders)} órdenes` },
        { label: "Compras del mes", value: clp(purchases), note: "Base factura electrónica" },
        { label: "Compras / Ventas", value: pct((purchases / pos.total) * 100), note: "Presión de margen" },
        { label: "Brecha Ventas - Compras", value: clp(gap), note: `${pct((gap / pos.total) * 100)} sobre ventas` },
      ],
      risers: data.risers.map((riser) => ({ supply: riser.supply, change: `+${pct(riser.pct)}` })),
      schedule: "Envíos programados · lunes 08:00",
    },
    assistant: {
      question: `¿Cuánto llevo en ${assistantAccount.name} este mes?`,
      answer: `Llevas ${clp(assistantAccount.spent)} de ${clp(assistantAccount.budget)} (${pct((assistantAccount.spent / assistantAccount.budget) * 100, 0)}). Hay 2 facturas de ${seed.vendors[data.assistant.vendor]} sin cuenta contable, por ${clp(data.assistant.amount)}.`,
      change: `Asignar «${assistantAccount.name}» a 2 facturas`,
      changeDetail: `${seed.vendors[data.assistant.vendor]} · ${clp(data.assistant.amount)}`,
    },
    inventory: {
      title: "Resultado: diferencias vs conteo",
      period: "Consulta 2026-11-01 a 2026-11-30",
      kpis: [
        { label: "Diferencia estimada", value: clp(stockImpact), note: `${stock.length} insumos con conteo real` },
        { label: "Dónde mirar", value: "2 locales", note: "Consulta consolidada" },
      ],
      filters: [
        { label: "Mayor plata", count: stock.length },
        { label: "Faltantes", count: stock.filter((row) => row.impactValue < 0).length },
        { label: "Sobrantes", count: stock.filter((row) => row.impactValue > 0).length },
      ],
      rows: stock,
    },
  };
}

export type V3PlatformScenes = ReturnType<typeof buildV3PlatformScenes>;
