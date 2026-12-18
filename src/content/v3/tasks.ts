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

/**
 * What Ruka does beyond purchases, said after the six tasks. Only what the product ships today:
 * sales documents from the SII, point-of-sale sales connected by Ruka's team (brands are not named: the landing rules forbid it),
 * purchases against sales on the home screen, reports and custom panels, and the in-app assistant.
 */
export const v3TasksBeyond = {
  title: "Y tus compras se cruzan con el resto del negocio.",
  items: [
    {
      label: "Ventas",
      text: "Tus facturas y boletas emitidas llegan desde el SII. Si usas un punto de venta compatible, el equipo de Ruka lo conecta.",
    },
    {
      label: "Compra versus venta",
      text: "El inicio muestra cuánto compras frente a cuánto vendes, y qué insumos vienen al alza.",
    },
    {
      label: "Reportes y paneles",
      text: "Descarga tus compras, pagos y variaciones de precio, o arma paneles a tu medida y recíbelos por correo.",
    },
    {
      label: "Asistente",
      text: "Pregúntale por tus datos dentro de Ruka. Prepara los cambios y tú los apruebas.",
    },
  ],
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

/**
 * Example business of the scenes («Los Aromos SpA»), the same one the hero shows.
 * Every figure adds up: 448.300 + 19 % = 533.477 · 224.910 + 221.102 + 181.475 = 627.487 ·
 * 16.875 × 1,12 = 18.900 · (18.900 − 16.875) × 8 = 16.200 · 4.900 / 1,19 − 1.015 = 3.103.
 */
export const v3TaskScenes = {
  invoice: {
    folio: "48213",
    issuer: "Distribuidora Andina Ltda.",
    issuerRut: "77215340-6",
    receiver: "Los Aromos SpA",
    receiverRut: "76482915-8",
    issued: "15-12-2026",
    due: "14-01-2027",
    total: "$533.477",
  },
  /** «Facturas de compra»: Documento · Proveedor / empresa · Vence · Total · Pago. */
  purchases: [
    { folio: "48213", vendor: "Distribuidora Andina Ltda.", due: "14-01-2027", total: "$533.477" },
    { folio: "90117", vendor: "Lácteos del Sur S.A.", due: "14-12-2026", total: "$221.102" },
    { folio: "15820", vendor: "Verduras La Vega SpA", due: "16-12-2026", total: "$181.475" },
    { folio: "3398", vendor: "Tostadores del Maule SpA", due: "27-12-2026", total: "$531.930" },
  ],
  /** Two purchases of the same thing under different names, and the master supply that gathers them. */
  supplies: {
    lines: [
      { name: "Harina panadera sin polvos 25 kg", source: "Factura Nº 48213 · Distribuidora Andina Ltda.", qty: "8,00", price: "$18.900", total: "$151.200" },
      { name: "Harina s/polvos saco 25 kg", source: "Factura Nº 7731 · Molinera del Maipo SpA", qty: "4,00", price: "$18.500", total: "$74.000" },
    ],
    supply: { name: "Harina sin polvos", unit: "Kilogramo", items: "2", vendors: "2", lastPrice: "$756" },
  },
  prices: {
    product: "Harina panadera sin polvos 25 kg",
    incident: "Incidencia #12",
    agreed: "$16.875",
    invoiced: "$18.900",
    difference: "$16.200",
    tag: "+12% sobre tu acuerdo",
  },
  reception: {
    product: "Aceite vegetal 5 L",
    expected: "10 UN",
    received: "8",
    receivedLabel: "8 UN",
    missing: "Faltan 2 UN",
    by: "Camila Rojas · 17-12-2026",
  },
  recipes: {
    name: "Kuchen de manzana",
    cost: "$1.015",
    price: "$4.900",
    margin: "$3.103",
    marginNote: "75,4% sobre venta neta",
    foodCost: "24,6%",
    target: "Meta margen: 65,0%",
  },
  payments: {
    rows: [
      { folio: "48090", vendor: "Distribuidora Andina Ltda.", due: "09-12-2026", balance: "$224.910", checked: true, overdue: true },
      { folio: "90117", vendor: "Lácteos del Sur S.A.", due: "14-12-2026", balance: "$221.102", checked: true, overdue: true },
      { folio: "15820", vendor: "Verduras La Vega SpA", due: "16-12-2026", balance: "$181.475", checked: true, overdue: true },
      { folio: "15944", vendor: "Verduras La Vega SpA", due: "17-12-2026", balance: "$63.546", checked: false, overdue: false },
    ],
    count: "3",
    total: "$627.487",
    summary: "3 facturas · 3 proveedores",
  },
} as const;
