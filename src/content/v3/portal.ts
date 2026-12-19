import { addDays, clp, count } from "@/components/v3/ui/v3Format";
import type { V3Objective } from "@/utils/v3Onboarding";

/**
 * The contract between /v3 and the self-onboarding portal of Ruka V3.
 *
 * Every string and figure here is copied LITERALLY from the portal's source (repo ruka_v3, worktree
 * guia-transicion-v2-v3), so the landing shows the same words and numbers the visitor finds after the click.
 * Each block names its origin as file:line. Change one only together with the other.
 *
 * Paths are relative to the ruka_v3 worktree:
 *   objective.rb     app/presenters/self_onboarding/objective.rb
 *   example_data.rb  app/presenters/self_onboarding/example_data.rb
 *   helper.rb        app/helpers/self_onboarding_helper.rb
 *   plan_catalog.rb  packs/billing/app/services/billing/plan_catalog.rb
 *   registry.rb      packs/procurement/app/services/procurement/bank_rosters/registry.rb
 *   trial.rb         packs/billing/app/services/billing/trial.rb
 *   metrics.rb       packs/inventory/app/services/inventory/recipes/commercial_metrics.rb
 */

/* ------------------------------------------------------------------ Offer and action */

/** The one label of the primary action on the whole page. */
export const V3_CTA = "Empezar gratis";

/** plan_catalog.rb:8 — TRIAL_DAYS = 7 */
export const V3_TRIAL_DAYS = 7;

/** plan_catalog.rb:9 — VAT_RATE = 0.19 */
export const V3_VAT_RATE = 0.19;

/**
 * trial.rb:12-15 — the trial starts the day the SII is connected; `ends_on = start + 7` is the first day without free
 * use, and the date a person reads in «hasta el …» is the day before it. Printing `start + 7` promises a day too many.
 */
export function trialLastFreeDay(start: Date): Date {
  return addDays(start, V3_TRIAL_DAYS - 1);
}

/* ------------------------------------------------------------------ Plans */

export type V3Plan = {
  code: "start" | "core" | "scale" | "enterprise";
  name: string;
  /** Net CLP per month; null for the contact plan. */
  netPrice: number | null;
  /** Purchase documents per month; null for the contact plan. */
  monthlyDocumentCap: number | null;
  /** The portal's plan table marks it «Más elegido» (plan_table_component.html.erb:6). */
  featured: boolean;
};

/**
 * plan_catalog.rb:12-17 — DEFAULTS. Checked against src/content/pricing.ts of this repo
 * (Start $99.990 / 200, Core $249.990 / 500, Scale $449.990 / 1.200, A medida): same names, prices and caps.
 */
export const V3_PLANS: readonly V3Plan[] = [
  { code: "start", name: "Start", netPrice: 99_990, monthlyDocumentCap: 200, featured: false },
  { code: "core", name: "Core", netPrice: 249_990, monthlyDocumentCap: 500, featured: true },
  { code: "scale", name: "Scale", netPrice: 449_990, monthlyDocumentCap: 1_200, featured: false },
  { code: "enterprise", name: "A medida", netPrice: null, monthlyDocumentCap: null, featured: false },
];

/** plan_catalog.rb:35 — gross(net) = (net * 1.19).round */
export function planGross(net: number): number {
  return Math.round(net * (1 + V3_VAT_RATE));
}

/** plan_catalog.rb:23 — starting_plan: the cheapest priced plan. */
export function startingPlan(plans: readonly V3Plan[] = V3_PLANS): V3Plan {
  return plans.filter((plan) => plan.netPrice !== null).reduce((cheapest, plan) => ((plan.netPrice ?? 0) < (cheapest.netPrice ?? 0) ? plan : cheapest));
}

/** plan_catalog.rb:26 — contact_threshold: the largest cap of a priced plan (1.200). */
export function contactThreshold(plans: readonly V3Plan[] = V3_PLANS): number {
  return Math.max(...plans.map((plan) => plan.monthlyDocumentCap ?? 0));
}

/** plan_catalog.rb:29-33 — for_volume: the smallest priced plan whose cap covers the volume; above every cap, the contact plan. */
export function planForVolume(documents: number, plans: readonly V3Plan[] = V3_PLANS): V3Plan {
  const priced = plans.filter((plan) => plan.monthlyDocumentCap !== null).sort((a, b) => (a.monthlyDocumentCap ?? 0) - (b.monthlyDocumentCap ?? 0));
  return priced.find((plan) => documents <= (plan.monthlyDocumentCap ?? 0)) ?? plans.find((plan) => plan.netPrice === null) ?? priced[priced.length - 1];
}

/**
 * so/_portal.html.erb:36 — «7 días gratis. Sin tarjeta.» + « Después, desde $99.990 + IVA al mes según tus facturas.»
 * The price is computed from the catalog so the sentence can never drift from the table.
 */
export const V3_OFFER = `${V3_TRIAL_DAYS} días gratis. Sin tarjeta.`;
export const V3_OFFER_AFTER = `Después, desde ${clp(startingPlan().netPrice ?? 0)} + IVA al mes según tus facturas.`;
export const V3_OFFER_LONG = `${V3_OFFER} ${V3_OFFER_AFTER}`;

/**
 * Words of the plan surfaces.
 * table:  app/components/billing/plan_table_component.html.erb:6-17 and so/_portal.html.erb:58-61
 * reco:   app/components/billing/plan_recommendation_component.{rb:8,35,51;html.erb:7-9}
 */
export const V3_PLAN_COPY = {
  sheetTitle: "Un plan según tus facturas",
  sheetLead: "No tienes que elegir ahora: al conectar tu SII te decimos cuál te corresponde.",
  sheetNote: "Precios netos, en pesos. Un documento es una factura o nota de crédito de compra.",
  featured: "Más elegido",
  priceSuffix: "+ IVA al mes",
  /** plan_table_component.html.erb:9 */
  grossLine: (net: number) => `Total con IVA: ${clp(planGross(net))} al mes`,
  cap: (documents: number) => `Hasta ${count(documents)} documentos de compra al mes`,
  contactName: (threshold: number = contactThreshold()) => `Más de ${count(threshold)}`,
  contactCap: "Documentos al mes, o varios locales. Armamos un plan a tu medida.",
  contactAction: "Conversemos",
  recoTitle: "Tu plan según tus compras",
  recoVolume: (documents: number) => `Recibes hasta ${count(documents)} ${documents === 1 ? "documento" : "documentos"} de compra al mes.`,
  recoPlan: (name: string) => `Plan ${name}`,
  recoGross: (net: number, cap: number) => `${clp(planGross(net))} con IVA. Incluye hasta ${count(cap)} documentos al mes.`,
  /** `lastFreeDay` already formatted dd-mm: `formatDayMonth(trialLastFreeDay(today))`. Never `today + 7`. */
  recoTrial: (lastFreeDay: string) => `${V3_TRIAL_DAYS} días gratis: hasta el ${lastFreeDay}. No te cobramos nada sin que lo confirmes.`,
} as const;

/* ------------------------------------------------------------------ The five steps */

export type V3PhaseKey = "choose" | "task" | "account" | "platform" | "data";

/** helper.rb:215-216 — SETUP_PHASES: «Paso n de 5 · <label>» on every screen of the process. */
export const V3_PHASES: readonly { key: V3PhaseKey; label: string }[] = [
  { key: "choose", label: "Elige" },
  { key: "task", label: "Prueba" },
  { key: "account", label: "Tu cuenta" },
  { key: "platform", label: "Tu negocio" },
  { key: "data", label: "Conexión SII" },
];

/** helper.rb:244-248 — so_step_count: "Paso 2 de 5 · Prueba" (step is 1-based). */
export function stepCount(step: number): string {
  const phase = V3_PHASES[step - 1] ?? V3_PHASES[0];
  return `Paso ${V3_PHASES.indexOf(phase) + 1} de ${V3_PHASES.length} · ${phase.label}`;
}

/** so/_portal.html.erb:10-11, 33, 38-40 and helper.rb:400-403 — the words of step 1. */
export const V3_CHOOSE_SCREEN = {
  title: "¿Qué quieres resolver primero?",
  sub: "Empieza por uno. Después puedes usar todos.",
  assisted: "¿Buscas inventario, ventas de tu caja o gastos por cuenta? Lo armamos contigo.",
  assistedAction: "Conversemos",
  plansAction: "Ver planes",
  helpChoose: "Ayúdame a elegir",
  door: `¿Varios locales o más de ${count(contactThreshold())} documentos? Conversemos`,
  signin: "Entrar a Ruka",
} as const;

/** so/_scene.html.erb:14 and the example layout (layouts: so-x-top-label) — how the portal labels its examples. */
export const V3_EXAMPLE_LABELS = {
  data: "Datos de ejemplo",
  business: "Negocio de ejemplo",
  nothingSaved: "Nada se guarda",
  turn: "Tu turno",
  askAi: "Pregúntale a la IA",
} as const;

/**
 * Literals of the example scenes, so the task cards and the steps print the same words.
 * payments: so/scenes/_payments.html.erb:11 (held), :14 (cue), :21 (figure), :23 (bank).
 */
export const V3_SCENE_COPY = {
  payments: {
    figure: "Nómina lista",
    held: "retenida por recepción",
    cue: "Desmárcala",
    bank: "Formato de tu banco",
    invoice: (folio: string) => `Factura ${folio}`,
  },
} as const;

/** lucide icon names of the trust panel, as the portal passes them to its `icon` helper. */
export type V3TrustIcon = "download" | "ban" | "lock" | "settings";

/**
 * so/_trust_panel.html.erb:5-10 (the four facts), :26 (the SII's own advice), :54 (title).
 * Only claims backed by the product's code: print them literally.
 */
export const V3_TRUST: { title: string; facts: readonly { icon: V3TrustIcon; text: string }[]; advice: string } = {
  title: "Cómo protegemos tu acceso",
  facts: [
    { icon: "download", text: "Sólo trae tus datos tributarios" },
    { icon: "ban", text: "No emite ni cede documentos" },
    { icon: "lock", text: "Se guarda cifrada" },
    { icon: "settings", text: "La quitas cuando quieras" },
  ],
  advice: "El SII recomienda no compartir tu clave. Si prefieres no escribirla, usa tu certificado digital o pídele a tu contador que la conecte.",
};

/* ------------------------------------------------------------------ The six tasks */

/** objective.rb:55 — ACTORS: who signs each step. */
export const V3_ACTORS = { ruka: "Agente", you: "Tú", ai: "IA" } as const;
export type V3Actor = keyof typeof V3_ACTORS;

export type V3HowStep = { actor: V3Actor; text: string };

/** lucide icon names exactly as the portal passes them to its `icon` helper. */
export type V3ObjectiveIcon = "landmark" | "package-check" | "trending-up" | "combine" | "calculator" | "file-down";

export type V3PortalObjective = {
  key: V3Objective;
  /** objective.rb GROUPS title the task is listed under on step 1. */
  group: "Dinero y compras" | "Productos y facturas";
  /** Row title on step 1. */
  label: string;
  /** objective.rb:36 SHORTS — tab and chip label. */
  short: string;
  /** Row hint on step 1. */
  hint: string;
  icon: V3ObjectiveIcon;
  /** Task page H1: `headline` + accent phrase. */
  headline: string;
  accent: string;
  promise: string;
  /** The three steps with their actor, in order. */
  how: readonly [V3HowStep, V3HowStep, V3HowStep];
  /** Index (0-based) of the step the visitor does in the example. */
  tryStep: number;
  /** "Tu turno: …" as the portal stores it. */
  tryHint: string;
  /** The same without the prefix, capitalised (objective.rb:19 try_action). */
  tryAction: string;
  limit: string;
  needs: readonly string[];
  aiPrompt: string;
  /** objective.rb:41-52 AGENTS — [name, status before the visitor's turn, short "already did"]. */
  agent: string;
  ready: string;
  did: string | null;
  /** Result line of the task on the home map. */
  teaser: string;
  /** The portal's own button on the task page. The landing never uses it as a label: its action is always V3_CTA. */
  portalCta: string;
  /** objective.rb:32 CAUTIONS — the result of the example is a warning, not a success. */
  caution: boolean;
  /** example_data.rb:10-21 TITLES */
  exampleTitle: string;
  /** helper.rb:295-298 SCENE_TITLES */
  sceneTitle: string;
  /** Only where the portal's wording breaks §3 of the brief: the literal, kept out of the public fields. */
  portalLiteral?: { headline: string; accent: string };
};

/**
 * objective.rb:60-115 (ALL), :36-38 (SHORTS), :41-52 (AGENTS), :26-29 (GROUPS).
 * Only the six self-serve tasks of step 1; inventory, sales, accounting and reports are assisted or tools.
 */
export const V3_OBJECTIVES: Record<V3Objective, V3PortalObjective> = {
  // objective.rb:60-67
  payments: {
    key: "payments",
    group: "Dinero y compras",
    label: "Pagar a mis proveedores",
    short: "Pagos",
    hint: "La nómina para tu banco, lista.",
    icon: "landmark",
    headline: "Paga a tus proveedores,",
    accent: "sin planillas.",
    promise: "Eliges qué pagar. Ruka arma la nómina para tu banco.",
    how: [
      { actor: "ruka", text: "Junta tus deudas por proveedor" },
      { actor: "you", text: "Eliges qué facturas pagar" },
      { actor: "ruka", text: "Arma el archivo para el banco" },
    ],
    tryStep: 1,
    tryHint: "Tu turno: desmarca una factura",
    tryAction: "Desmarca una factura",
    limit: "Descargar la nómina no transfiere dinero. Pagas tú, en tu banco.",
    needs: ["Tus facturas de compra, desde el SII", "La cuenta bancaria de cada proveedor"],
    aiPrompt: "Prepárame la nómina de esta semana.",
    agent: "Agente de pagos",
    ready: "Juntó 3 facturas por pagar; una está retenida por recepción.",
    did: "Juntó 3 facturas",
    teaser: "$119.000 listos para tu banco",
    portalCta: "Preparar mi nómina",
    caution: false,
    exampleTitle: "De tus facturas a una nómina bancaria",
    sceneTitle: "Por pagar",
  },
  // objective.rb:68-75
  reception: {
    key: "reception",
    group: "Dinero y compras",
    label: "Revisar lo que recibo",
    short: "Recepción",
    hint: "Diferencias antes de pagar.",
    icon: "package-check",
    headline: "Paga solo",
    accent: "lo que llegó.",
    promise: "Anota cada entrega. Si falta algo, Ruka retiene el pago.",
    how: [
      { actor: "ruka", text: "Trae la factura de la entrega" },
      { actor: "you", text: "Anotas cuánto llegó" },
      { actor: "ruka", text: "Retiene el pago si falta algo" },
    ],
    tryStep: 1,
    tryHint: "Tu turno: anota cuántos kilos llegaron",
    tryAction: "Anota cuántos kilos llegaron",
    limit: "Tú anotas lo recibido. Una diferencia la resuelves con tu proveedor.",
    needs: ["Facturas con detalle de productos", "Recepción activada en tu cuenta"],
    aiPrompt: "Registra el faltante de esta entrega.",
    agent: "Agente de recepción",
    ready: "Trajo la factura de la entrega: 20 kg facturados.",
    did: "Trajo la factura",
    teaser: "−2 kg detectados antes de pagar",
    portalCta: "Revisar mis recepciones",
    caution: true,
    exampleTitle: "Lo facturado y lo que realmente llegó",
    sceneTitle: "Recepción · Factura 1003",
  },
  // objective.rb:76-83
  prices: {
    key: "prices",
    group: "Dinero y compras",
    label: "Controlar mis precios de compra",
    short: "Precios",
    hint: "Alzas y acuerdos a la vista.",
    icon: "trending-up",
    // The portal's H1 («Ninguna subida se te escapa.») is an absolute guarantee, which §3 of the brief forbids on
    // the landing. Public wording built from the portal's own hint for this task; the literal stays in portalLiteral.
    headline: "Alzas y acuerdos,",
    accent: "a la vista.",
    portalLiteral: { headline: "Ninguna subida", accent: "se te escapa." },
    promise: "Si no cumple tu acuerdo, Ruka bloquea el pago y avisa al proveedor.",
    how: [
      { actor: "you", text: "Registras tu acuerdo y revisas compras" },
      { actor: "ruka", text: "Si una compra no cumple, bloquea el pago" },
      { actor: "ai", text: "Avisa a tu proveedor" },
    ],
    tryStep: 0,
    tryHint: "Tu turno: prueba otra compra",
    tryAction: "Prueba otra compra",
    limit: "Sin acuerdo vigente, solo avisa la subida.",
    needs: ["Compras del mismo producto", "Tus acuerdos con proveedores, si los tienes"],
    aiPrompt: "¿Cuánto subió el tomate por kilo?",
    agent: "Agente de precios",
    ready: "Comparó tus compras con tu acuerdo.",
    did: "Revisó tu acuerdo",
    teaser: "+10%: pago bloqueado",
    portalCta: "Controlar mis precios",
    caution: true,
    exampleTitle: "Un aumento que ya puedes identificar",
    sceneTitle: "Precio neto por kg",
  },
  // objective.rb:84-91
  supplies: {
    key: "supplies",
    group: "Productos y facturas",
    label: "Ordenar mis productos",
    short: "Insumos",
    hint: "La IA junta lo que es igual.",
    icon: "combine",
    headline: "Cada producto,",
    accent: "en su insumo.",
    promise: "La IA agrupa en un solo insumo lo que compras con distintos nombres.",
    how: [
      { actor: "ruka", text: "Trae los productos de tus facturas" },
      { actor: "ai", text: "Los agrupa en insumos" },
      { actor: "you", text: "Revisas precios de insumos ya agrupados" },
    ],
    tryStep: 1,
    tryHint: "Tu turno: pídele a la IA que los agrupe",
    tryAction: "Pídele a la IA que los agrupe",
    limit: "Necesita el detalle de productos de tus facturas.",
    needs: ["Detalle de productos de tus compras", "Unidades y presentaciones"],
    aiPrompt: "¿Quién me vende más barato el tomate?",
    agent: "Agente de insumos",
    ready: "Trajo 3 productos de tus facturas para agruparlos.",
    did: "Trajo 3 productos",
    teaser: "3 productos, 2 insumos maestros",
    portalCta: "Ordenar mis productos",
    caution: false,
    exampleTitle: "Un insumo por producto, aunque cambie el nombre",
    sceneTitle: "Insumos maestros",
  },
  // objective.rb:92-99
  recipes: {
    key: "recipes",
    group: "Productos y facturas",
    label: "Conocer mis costos y márgenes",
    short: "Costos",
    hint: "Cuánto cuesta y cuánto deja.",
    icon: "calculator",
    headline: "Cuánto cuesta",
    accent: "y cuánto te deja.",
    promise: "Calcula el costo con los precios de tus compras.",
    how: [
      { actor: "ruka", text: "Calcula el costo con tus compras" },
      { actor: "you", text: "Pones tu precio de venta" },
      { actor: "ruka", text: "Muestra cuánto te deja" },
    ],
    tryStep: 1,
    tryHint: "Tu turno: escribe tu precio de venta",
    tryAction: "Escribe tu precio de venta",
    limit: "Es lo que deja cada venta, no tu utilidad final.",
    needs: ["Ingredientes y cantidades de cada producto", "Tu precio de venta"],
    aiPrompt: "¿Qué productos subieron de costo?",
    agent: "Agente de costos",
    ready: "Costeó una unidad con los precios de tus compras.",
    did: "Costeó una unidad",
    teaser: "72% de margen por unidad",
    portalCta: "Costear mis productos",
    caution: false,
    exampleTitle: "De los ingredientes al margen de tu receta",
    sceneTitle: "Costo por unidad",
  },
  // objective.rb:108-115
  purchases: {
    key: "purchases",
    group: "Productos y facturas",
    label: "Reunir mis facturas de compra",
    short: "Facturas",
    hint: "Del SII y tu facturador, sin digitar.",
    icon: "file-down",
    headline: "Tus compras,",
    accent: "sin digitar.",
    promise: "Conectas el SII y tu facturador. Ruka trae cada factura, sin digitar.",
    how: [
      { actor: "you", text: "Conectas el SII y tu facturador" },
      { actor: "ruka", text: "Trae cada factura" },
      { actor: "ruka", text: "Las ordena por proveedor" },
    ],
    tryStep: 0,
    tryHint: "Tu turno: tráelas del SII y tu facturador",
    tryAction: "Tráelas del SII y tu facturador",
    limit: "El detalle por producto necesita la clave del representante legal o su certificado.",
    needs: ["Clave SII o certificado digital", "RUT de tu empresa"],
    aiPrompt: "¿Qué facturas siguen pendientes?",
    agent: "Agente de facturas",
    ready: "Espera tu conexión al SII y tu facturador. En el ejemplo, basta un clic.",
    did: null,
    teaser: "3 facturas reunidas solas",
    portalCta: "Conectar mis compras",
    caution: false,
    exampleTitle: "Así se verán tus facturas",
    sceneTitle: "Facturas de compra",
  },
};

/** objective.rb:26-29 — GROUPS: step 1 lists six tasks in two groups, in this order. */
export const V3_OBJECTIVE_GROUPS: readonly { title: V3PortalObjective["group"]; keys: readonly V3Objective[] }[] = [
  { title: "Dinero y compras", keys: ["payments", "prices", "reception"] },
  { title: "Productos y facturas", keys: ["supplies", "recipes", "purchases"] },
];

/** The six tasks in the order of step 1. */
export const V3_OBJECTIVE_ORDER: readonly V3Objective[] = V3_OBJECTIVE_GROUPS.flatMap((group) => group.keys);

const ORDINALS = ["primero", "segundo", "tercero"] as const;

/** helper.rb:273-282 — so_agent_line: "Hace 2 de 3 pasos por ti · el segundo es tuyo". */
export function agentLine(objective: V3PortalObjective): string {
  const mine = objective.how.filter((step) => step.actor === "you").length;
  if (mine > 1) return "Tú eliges · el agente prepara el archivo";
  const head = `Hace ${objective.how.length - mine} de ${objective.how.length} pasos por ti`;
  return mine === 1 ? `${head} · el ${ORDINALS[objective.how.findIndex((step) => step.actor === "you")]} es tuyo` : head;
}

/**
 * helper.rb:65-86 — STAGE_LEADS: what each setup step is for, in the words of the chosen task.
 * `platform` is built there from STAGE_PURPOSES (helper.rb:62-64).
 */
const STAGE_PURPOSES: Record<V3Objective, string> = {
  payments: "pagar a tus proveedores",
  prices: "controlar tus precios de compra",
  reception: "revisar lo que recibes",
  supplies: "ordenar tus productos en insumos",
  recipes: "costear tus recetas",
  purchases: "ordenar tus facturas de compra",
};

export const V3_STAGE_LEADS: Record<"access" | "platform" | "connection", Record<V3Objective, string>> = {
  access: {
    payments: "Guarda tu progreso para reunir tus facturas y armar tu nómina.",
    prices: "Guarda tu progreso para detectar alzas de precio en tus compras.",
    reception: "Guarda tu progreso para comparar tus entregas contra cada factura.",
    supplies: "Guarda tu progreso para ordenar tus productos en insumos.",
    recipes: "Guarda tu progreso para costear tus recetas con precios reales.",
    purchases: "Guarda tu progreso para reunir tus facturas del SII sin digitar.",
  },
  platform: {
    payments: `Crea el espacio donde tu equipo va a ${STAGE_PURPOSES.payments}. Te sugerimos una dirección para entrar.`,
    prices: `Crea el espacio donde tu equipo va a ${STAGE_PURPOSES.prices}. Te sugerimos una dirección para entrar.`,
    reception: `Crea el espacio donde tu equipo va a ${STAGE_PURPOSES.reception}. Te sugerimos una dirección para entrar.`,
    supplies: `Crea el espacio donde tu equipo va a ${STAGE_PURPOSES.supplies}. Te sugerimos una dirección para entrar.`,
    recipes: `Crea el espacio donde tu equipo va a ${STAGE_PURPOSES.recipes}. Te sugerimos una dirección para entrar.`,
    purchases: `Crea el espacio donde tu equipo va a ${STAGE_PURPOSES.purchases}. Te sugerimos una dirección para entrar.`,
  },
  connection: {
    payments: "Así Ruka trae tus facturas para armar tu primera nómina de pagos.",
    prices: "Así Ruka trae tus facturas y detecta qué productos subieron de precio.",
    reception: "Así Ruka trae tus facturas para revisar qué llegó en cada entrega.",
    supplies: "Así Ruka trae tus compras para agrupar sus productos en insumos.",
    recipes: "Así Ruka trae tus precios de compra para costear tus recetas.",
    purchases: "Así Ruka trae automáticamente tus facturas de compra.",
  },
};

/* ------------------------------------------------------------------ Example data */

export type V3ExampleInvoice = { folio: string; vendor: string; item: string; quantity: number; unitPrice: number };

/**
 * example_data.rb:5-9 (INVOICES), :24-27 (RECIPE), :28-31 (BASE_SALE_PRICE, PRICE_RANGE, HELD_FOLIOS).
 * One fictional kitchen. Never mix it with the hero's demo tenant (Los Aromos SpA).
 */
export const V3_EXAMPLE = {
  invoices: [
    { folio: "1001", vendor: "Huerta de ejemplo", item: "Tomate a granel", quantity: 20, unitPrice: 2_000 },
    { folio: "1002", vendor: "Despensa de ejemplo", item: "Arroz grado 1", quantity: 50, unitPrice: 1_200 },
    { folio: "1003", vendor: "Huerta de ejemplo", item: "Tomate fresco / kg", quantity: 20, unitPrice: 2_200 },
  ] as readonly V3ExampleInvoice[],
  /** One portion of «Arroz con tomate»: each ingredient costs at the price of the invoice that last brought it. */
  recipe: [
    { supply: "tomate", name: "Tomate", perPortion: 0.2, folio: "1003" },
    { supply: "arroz", name: "Arroz", perPortion: 0.1, folio: "1002" },
  ] as readonly { supply: string; name: string; perPortion: number; folio: string }[],
  baseSalePrice: 2_380,
  priceRange: { min: 600, max: 20_000 },
  /** Invoices whose reception has observations: their payment stays out of the roster. */
  heldFolios: ["1003"] as readonly string[],
  /** example_data.rb:45-47 — recipe_metrics: a batch of 10 portions, 70% target margin. */
  recipeYield: 10,
  recipeUnit: "porción",
  targetMarginPercentage: 70,
} as const;

/** example_data.rb:33 */
export function exampleInvoice(folio: string): V3ExampleInvoice {
  const invoice = V3_EXAMPLE.invoices.find((row) => row.folio === folio);
  if (!invoice) throw new Error(`Unknown example invoice ${folio}`);
  return invoice;
}

/** example_data.rb:34 — gross = quantity * unit_price * 119 / 100 (integer division). */
export function exampleGross(invoice: V3ExampleInvoice): number {
  return Math.floor((invoice.quantity * invoice.unitPrice * 119) / 100);
}

/** Net of one invoice (quantity * unit price). */
export function exampleNet(invoice: V3ExampleInvoice): number {
  return invoice.quantity * invoice.unitPrice;
}

/** example_data.rb:35 */
export function exampleNetTotal(): number {
  return V3_EXAMPLE.invoices.reduce((sum, invoice) => sum + exampleNet(invoice), 0);
}

/** example_data.rb:31 */
export function isHeld(invoice: V3ExampleInvoice): boolean {
  return V3_EXAMPLE.heldFolios.includes(invoice.folio);
}

/** example_data.rb:36-42 — each ingredient traced to its invoice. */
export function recipeTrace() {
  return V3_EXAMPLE.recipe.map((row) => {
    const source = exampleInvoice(row.folio);
    return { supply: row.name, key: row.supply, perPortion: row.perPortion, unitPrice: source.unitPrice, amount: Math.round(row.perPortion * source.unitPrice), folio: row.folio, vendor: source.vendor };
  });
}

/** example_data.rb:43 — cost of one portion ($560). */
export function recipeCost(): number {
  return recipeTrace().reduce((sum, row) => sum + row.amount, 0);
}

/**
 * example_data.rb:44-48 through metrics.rb:27-45 — what one portion leaves at a sale price that includes VAT.
 * At the base price ($2.380): net sale $2.000, cost $560, margin $1.440 = 72 %, the figure of the task's teaser.
 */
export function recipeMetrics(salePrice: number = V3_EXAMPLE.baseSalePrice) {
  const netSale = salePrice / (1 + V3_VAT_RATE);
  const unitCost = recipeCost();
  const marginValue = netSale - unitCost;
  return {
    salePrice,
    netSale,
    unitCost,
    marginValue,
    marginPercentage: netSale > 0 ? (marginValue / netSale) * 100 : 0,
    targetMarginPercentage: V3_EXAMPLE.targetMarginPercentage,
  };
}

/* ------------------------------------------------------------------ Bank formats of the payments example */

export type V3BankFormat = { key: string; label: string; kind: "XLSX" | "TXT" | "CSV"; grouping: "Por proveedor" | "Por factura" };

/**
 * registry.rb:26-144 through helper.rb:286-293 (so_bank_format_groups): formats grouped by bank; the label drops the
 * bank, any parenthesis and «por proveedor»; a format without `kind` is a TXT.
 */
export const V3_BANK_FORMATS: readonly { bank: string; formats: readonly V3BankFormat[] }[] = [
  {
    bank: "Santander",
    formats: [
      { key: "santander_supplier_payment", label: "Pago proveedores", kind: "XLSX", grouping: "Por proveedor" },
      { key: "santander_bulk_transfer_unitary", label: "Transferencia masiva unitaria", kind: "XLSX", grouping: "Por factura" },
      { key: "santander_bulk_transfer_grouped", label: "Transferencia masiva agrupada", kind: "XLSX", grouping: "Por proveedor" },
    ],
  },
  {
    bank: "Itaú",
    formats: [
      { key: "itau_grouped", label: "Planilla agrupada", kind: "XLSX", grouping: "Por proveedor" },
      { key: "itau_unitary", label: "Planilla unitaria", kind: "XLSX", grouping: "Por factura" },
      { key: "itau_nel_grouped", label: "TXT NEL agrupado", kind: "TXT", grouping: "Por proveedor" },
      { key: "itau_nel_by_folio", label: "TXT NEL por folio", kind: "TXT", grouping: "Por factura" },
    ],
  },
  {
    bank: "BCI",
    formats: [
      { key: "bci_bulk_transfer", label: "Transferencia masiva", kind: "XLSX", grouping: "Por factura" },
      { key: "bci_supplier_payment", label: "Pago proveedores", kind: "XLSX", grouping: "Por factura" },
      { key: "bci_supplier_payment_grouped", label: "Planilla agrupada", kind: "XLSX", grouping: "Por proveedor" },
    ],
  },
  {
    bank: "Banco de Chile",
    formats: [
      { key: "chile_txt_nomina", label: "TXT nómina", kind: "TXT", grouping: "Por factura" },
      { key: "chile_txt_roster", label: "TXT roster", kind: "TXT", grouping: "Por factura" },
      { key: "chile_excel_grouped", label: "Excel nómina agrupada", kind: "XLSX", grouping: "Por proveedor" },
    ],
  },
  {
    bank: "Security",
    formats: [
      { key: "security_grouped", label: "Nómina agrupada", kind: "XLSX", grouping: "Por proveedor" },
      { key: "security_unitary", label: "Nómina unitaria", kind: "XLSX", grouping: "Por factura" },
    ],
  },
  { bank: "BICE", formats: [{ key: "bice_csv", label: "CSV", kind: "CSV", grouping: "Por factura" }] },
  { bank: "BancoEstado", formats: [{ key: "estado_xlsx", label: "XLSX", kind: "XLSX", grouping: "Por proveedor" }] },
  { bank: "Banco Internacional", formats: [{ key: "internacional_xlsx", label: "XLSX", kind: "XLSX", grouping: "Por proveedor" }] },
];
