import { V3_PLANS, V3_TRIAL_DAYS, planForVolume, planGross } from "@/content/v3/portal";
import type { V3Objective } from "@/utils/v3Onboarding";

/**
 * Four promises that compete with the same ad budget. Each one has its video, its page and its campaign, and the page
 * keeps the words of the ad. The pages are equal except for the promise, so the difference between them is the promise.
 *
 * Checked against ruka_v3 origin/main: with the company's SII key Ruka brings the electronic purchase invoices of this
 * month and the two before it (supplier, total and date). The products of each invoice come later: with the legal
 * representative's key when the company bills with the free SII system, or by connecting its billing system.
 *
 * The four examples tell the same invented business that the videos show: 246 invoices of 41 suppliers for
 * $30.124.600, of which 118 invoices for $14.286.500 are still to be paid.
 */
export type V3PromiseExample = {
  title: string;
  subtitle: string;
  figures: readonly { label: string; value: string; note: string }[];
  listTitle?: string;
  /** What the example leaves out, so its figures add up. */
  more?: string;
} & (
  | { kind: "invoices"; rows: readonly { supplier: string; folio: string; date: string; total: number; question?: string }[] }
  | { kind: "suppliers"; rows: readonly { supplier: string; total: number }[] }
  | { kind: "payable"; rows: readonly { supplier: string; folio: string; due: string; total: number }[] }
  | { kind: "increases"; rows: readonly { product: string; supplier: string; before: number; after: number }[] }
);

export type V3Question = { question: string; answer: string };

export type V3Promise = {
  slug: string;
  campaign: string;
  objective: V3Objective;
  /** Browser tab and shared link. */
  title: string;
  /** The H1 in two parts: the second one takes the accent. Together they are the question of the ad. */
  headline: readonly [string, string];
  lead: string;
  example: V3PromiseExample;
  sees: readonly string[];
  needs: readonly string[];
  share: string;
  close: string;
  questions: readonly V3Question[];
};

const PERIOD = "este mes y los dos anteriores";
const COMPANY_KEY = "La clave SII de la empresa: la de sii.cl con el RUT de la empresa. No es tu ClaveÚnica ni una clave personal.";
const NOT_HERE = "no me la mandes por aquí: se escribe sólo en el portal de Ruka. ¿Lo miras y me dices si la conectamos?";

export const v3Promises: readonly V3Promise[] = [
  {
    slug: "quien-factura",
    campaign: "torneo-quien-factura",
    objective: "purchases",
    title: "¿Quién le está facturando a tu empresa? | Ruka.ai",
    headline: ["¿Quién le está facturando", "a tu empresa?"],
    lead: `Ruka trae del SII las facturas electrónicas que recibió tu empresa ${PERIOD}. Tú dices a quién conoces.`,
    example: {
      kind: "invoices",
      title: "Facturas de compra",
      subtitle: "Este mes y los dos anteriores",
      figures: [
        { label: "Facturas", value: "246", note: "Recibidas en el período" },
        { label: "Proveedores", value: "41", note: "Les compraste en el período" },
      ],
      listTitle: "Algunas facturas del ejemplo",
      rows: [
        { supplier: "Distribuidora Ejemplo", folio: "48213", date: "15-12-2026", total: 339_364 },
        { supplier: "Plásticos Ejemplo", folio: "90117", date: "14-12-2026", total: 221_102 },
        { supplier: "Importadora Ejemplo", folio: "15820", date: "09-12-2026", total: 181_475 },
        { supplier: "Papeles Ejemplo", folio: "3304", date: "07-12-2026", total: 531_930 },
        { supplier: "Servicios Ejemplo", folio: "604", date: "03-12-2026", total: 148_750, question: "¿Y este, quién es?" },
      ],
      more: "5 de 246 facturas.",
    },
    sees: [
      "Cada factura electrónica recibida, con su proveedor, su total y su fecha.",
      "Cuántos proveedores le facturaron a tu empresa en esos meses.",
      "La lista completa, donde buscas por folio, proveedor o RUT.",
    ],
    needs: [COMPANY_KEY],
    share: `Hola. Quiero revisar qué proveedores le están facturando a la empresa. Se conecta con la clave SII de la empresa, pero ${NOT_HERE}`,
    close: "¿Los conoces a todos?",
    questions: [
      {
        question: "¿Ruka me dice si una factura es falsa?",
        answer: "No. Te muestra quién emitió cada factura, por cuánto y cuándo. Si corresponde o no, lo revisas tú.",
      },
    ],
  },
  {
    slug: "tres-proveedores",
    campaign: "torneo-tres-proveedores",
    objective: "purchases",
    title: "¿Qué tres proveedores se llevan más plata? | Ruka.ai",
    headline: ["¿Qué tres proveedores se llevan", "más plata de tu empresa?"],
    lead: `Ruka suma las facturas que recibió tu empresa ${PERIOD}. Los tres proveedores con más monto salen en la primera pantalla.`,
    example: {
      kind: "suppliers",
      title: "Tus compras",
      subtitle: "Este mes y los dos anteriores",
      figures: [
        { label: "Compras del período", value: "$30.124.600", note: "246 facturas, con IVA" },
        { label: "Proveedores", value: "41", note: "Les compraste en el período" },
      ],
      listTitle: "Tus mayores proveedores",
      rows: [
        { supplier: "Distribuidora Ejemplo", total: 7_842_300 },
        { supplier: "Papeles Ejemplo", total: 5_016_400 },
        { supplier: "Importadora Ejemplo", total: 3_298_700 },
      ],
      more: "Los otros 38 proveedores suman $13.967.200.",
    },
    sees: [
      "Tus tres mayores proveedores, cada uno con su monto.",
      "El total de compras del período, con IVA, y cuántas facturas lo suman.",
      "Cuántos proveedores le vendieron a tu empresa en esos meses.",
    ],
    needs: [COMPANY_KEY],
    share: `Hola. Quiero ver cuánto le estamos comprando a cada proveedor y cuáles son los tres mayores. Se conecta con la clave SII de la empresa, pero ${NOT_HERE}`,
    close: "¿Y en tu empresa, quiénes son?",
    questions: [
      {
        question: "¿Las notas de crédito se descuentan?",
        answer: "Depende. Si el SII informa a qué factura corresponde la nota, Ruka ya baja el monto de esa factura. Las que llegan sin esa referencia no se restan.",
      },
    ],
  },
  {
    slug: "por-pagar",
    campaign: "torneo-por-pagar",
    objective: "payments",
    title: "¿Cuánto falta por pagar a tus proveedores? | Ruka.ai",
    headline: ["¿Cuánto falta por pagar", "a tus proveedores?"],
    lead: `Ruka trae del SII las facturas de compra de ${PERIOD}. Respondes dos preguntas y ves el total por pagar, factura por factura.`,
    example: {
      kind: "payable",
      title: "Cuentas por pagar",
      subtitle: "A 30 días, desde el 1 de diciembre de 2026",
      figures: [{ label: "Total por pagar", value: "$14.286.500", note: "118 facturas" }],
      listTitle: "Algunas facturas del total",
      rows: [
        { supplier: "Papeles Ejemplo", folio: "3304", due: "06-01-2027", total: 531_930 },
        { supplier: "Importadora Ejemplo", folio: "15820", due: "08-01-2027", total: 181_475 },
        { supplier: "Plásticos Ejemplo", folio: "90117", due: "13-01-2027", total: 221_102 },
        { supplier: "Distribuidora Ejemplo", folio: "48213", due: "14-01-2027", total: 339_364 },
      ],
      more: "4 de 118 facturas. Las otras 114 suman $13.012.629.",
    },
    sees: [
      "El total por pagar y cada factura con su proveedor, su vencimiento y su saldo.",
      "Sólo las facturas emitidas desde la fecha que elijas.",
      "Si ya pagaste alguna, la marcas tú y sale del total.",
    ],
    needs: [
      COMPANY_KEY,
      "Dos respuestas: a cuántos días pagas y desde qué fecha quieres controlar. Si es principio de mes, elige el mes anterior para ver un total más completo.",
    ],
    share: `Hola. Quiero tener en un solo total las facturas que la empresa tiene por pagar a proveedores. Se conecta con la clave SII de la empresa, pero ${NOT_HERE}`,
    close: "¿Cuánto será en tu empresa?",
    questions: [
      {
        question: "¿Qué pasa con las facturas anteriores a la fecha que elijo?",
        answer: "Quedan como pagadas en Ruka. No mueve dinero y lo puedes deshacer. También puedes elegir «Quiero ver todas mis facturas por pagar». Sólo están las de este mes y los dos anteriores: si tienes una impaga más antigua, súmala aparte.",
      },
      {
        question: "¿Y las que ya pagué?",
        answer: "El SII no informa qué facturas pagaste. Si pagaste alguna después de la fecha que elegiste, la marcas como pagada y sale del total.",
      },
    ],
  },
  {
    slug: "que-subio",
    campaign: "torneo-que-subio",
    objective: "prices",
    title: "¿Qué producto te subió de precio tu proveedor? | Ruka.ai",
    headline: ["¿Qué producto te subió", "de precio tu proveedor?"],
    lead: "Ruka compara cada precio con tus compras anteriores y te muestra lo que más subió. Partes con la clave SII de la empresa; el detalle de los productos se conecta después, dentro de Ruka.",
    example: {
      kind: "increases",
      title: "Alertas de precio",
      subtitle: "Contra el promedio de tus compras anteriores. Precios netos por unidad",
      figures: [],
      rows: [
        { product: "Bolsa de basura 80x110, 10 un", supplier: "Plásticos Ejemplo", before: 1_375, after: 1_650 },
        { product: "Papel higiénico, 4 un", supplier: "Papeles Ejemplo", before: 2_000, after: 2_350 },
        { product: "Detergente líquido 3 L", supplier: "Distribuidora Ejemplo", before: 4_455, after: 4_990 },
      ],
      more: "Sólo aparecen alzas de más de 10%.",
    },
    sees: [
      "Los productos que más subieron, con su proveedor y el porcentaje.",
      "El precio nuevo al lado del promedio de tus compras anteriores.",
      "Sólo alzas de más de 10%. Si compraste algo una sola vez, no hay con qué compararlo.",
    ],
    needs: [
      COMPANY_KEY,
      "Después, ya dentro de Ruka, el detalle de los productos: sin él no hay precios que comparar. Si facturas con el sistema gratis del SII, llega con la clave del representante legal. Si usas otro, como Bsale, Haulmer o Toteat, llega al conectar ese sistema.",
    ],
    share: `Hola. Quiero ver qué productos nos subieron de precio, comparando nuestras propias facturas. Se parte con la clave SII de la empresa, pero ${NOT_HERE}`,
    close: "¿Qué subió en tus facturas?",
    questions: [
      {
        question: "¿Puedo partir sólo con la clave de la empresa?",
        answer: "Sí, así se parte. Con esa clave ves tus facturas. Los productos y sus precios llegan al conectar el detalle: con la clave del representante legal o conectando tu facturador.",
      },
    ],
  },
];

export const promisePath = (slug: string) => `/empieza/${slug}`;

export function promiseByPath(pathname: string): V3Promise | undefined {
  const path = pathname.replace(/\/+$/, "");
  return v3Promises.find((promise) => promisePath(promise.slug) === path);
}

/** The page as sent on WhatsApp: it keeps the campaign, so whoever opens it counts for the same promise. */
export const promiseShareUrl = (promise: V3Promise) =>
  `https://www.ruka.ai${promisePath(promise.slug)}?utm_source=whatsapp&utm_medium=referral&utm_campaign=${promise.campaign}`;

const pesos = (value: number) => `$${value.toLocaleString("es-CL")}`;
const [largest] = [...V3_PLANS].filter((plan) => plan.netPrice !== null).sort((a, b) => (b.monthlyDocumentCap ?? 0) - (a.monthlyDocumentCap ?? 0));

function planAnswer(documents: number) {
  const plan = planForVolume(documents);
  const net = plan.netPrice ?? 0;
  const cap = (plan.monthlyDocumentCap ?? 0).toLocaleString("es-CL");
  const cost = `Después de los ${V3_TRIAL_DAYS} días gratis, te correspondería el plan ${plan.name}: ${pesos(net)} + IVA al mes (${pesos(planGross(net))} con IVA), hasta ${cap} documentos de compra, contando notas de crédito. Al conectar el SII te confirmamos el plan.`;
  return plan === largest ? `${cost} Si recibes más, lo armamos contigo.` : cost;
}

/** Purchase documents a month. `documents` is the top of each range, which decides the plan. */
export const promiseSizes = [
  { key: "menos-50", label: "Menos de 50", documents: 49 },
  { key: "50-200", label: "50 a 200", documents: 200 },
  { key: "201-500", label: "201 a 500", documents: 500 },
  { key: "mas-500", label: "Más de 500", documents: 501 },
].map((size) => ({ ...size, answer: planAnswer(size.documents) }));

export const promiseCopy = {
  exampleLabel: "Datos de ejemplo",
  exampleNote: "Empresas y montos inventados.",
  heroNote: "La clave del SII se pide recién en el último paso, en el portal. Ruka es una empresa privada, no es el SII.",
  appBrowser: (app: string) => `¿Vienes desde ${app}? Si Google no te deja entrar, usa tu correo: te llega un código de 6 dígitos.`,
  sizeQuestion: "¿Cuántas facturas de compra recibe tu empresa al mes?",
  seesTitle: "Qué vas a ver",
  needsTitle: "Qué necesitas",
  noKeyTitle: "¿La clave de la empresa la tiene otra persona?",
  noKey: "Crea tu cuenta y pídesela desde el portal: le llega un enlace por correo y la conecta sin pasártela. El enlace dura 7 días.",
  share: "Preguntarle por WhatsApp",
  trustTitle: "Qué hace Ruka con tu clave",
  trust: [
    "Trae tus documentos tributarios. No emite ni cede documentos con ella, y no mueve dinero.",
    "La escribes sólo en el portal de Ruka, nunca en esta página, y se guarda cifrada.",
    "Para cortar el acceso, cambia la clave en sii.cl. La que guardamos deja de servir.",
    "Nunca te la pediremos por correo, WhatsApp ni teléfono.",
  ],
  private: "Más de 300 empresas usan Ruka. Es una empresa privada: no es el SII ni un banco.",
  siiAdvice: "El SII recomienda no compartir tu clave. Lee qué guardamos y cómo antes de decidir.",
  securityLink: "Cómo protegemos tu acceso",
  faqTitle: "Preguntas antes de empezar",
  questions: [
    {
      question: "¿Qué puede hacer Ruka con la clave?",
      answer: "Traer tus documentos tributarios desde el SII, como tus facturas de compra. No emite facturas ni cede documentos en tu nombre, y no paga por ti. Un acuse o reclamo en el SII sólo ocurre si alguien de tu equipo lo pide y la opción está activada; viene apagada.",
    },
    {
      question: "¿Cuánto demora?",
      answer: `La verificación del SII tarda unos segundos y la primera carga, unos minutos. Trae las facturas de ${PERIOD}, y sigue sola aunque cierres la página.`,
    },
    {
      question: "¿Qué pasa cuando terminan los 7 días?",
      answer: "Si no activas un plan, puedes seguir viendo tus datos, pero no cambiarlos. No te cobramos nada sin que lo confirmes. La conexión no se corta sola: mientras la clave sirva, Ruka puede seguir trayendo facturas nuevas. La prueba es una por empresa y empieza cuando conectas el SII.",
    },
  ] satisfies readonly V3Question[],
} as const;
