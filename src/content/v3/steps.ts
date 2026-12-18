import { V3_PHASES, type V3PhaseKey } from "@/content/v3/portal";

/** What the visitor does on each screen of the portal, in the order of `V3_PHASES` (helper.rb SETUP_PHASES). */
const STEP_TEXT: Record<V3PhaseKey, string> = {
  choose: "Eliges la tarea que quieres resolver primero. Después puedes usar todas.",
  task: "La pruebas con un ejemplo interactivo. Nada se guarda y no creas cuenta.",
  account: "Creas tu acceso con tu correo: te llega un código de seis dígitos. Aún no necesitas tu clave del SII.",
  platform: "Nombras tu negocio y Ruka te propone la dirección donde entrará tu equipo.",
  data: "Conectas tu empresa con la clave tributaria, con un certificado digital o con ayuda de tu contador. Ruka lo comprueba con el SII y te muestra tu plan antes de crear nada.",
};

/** Words of the portal screens shown as sheets (so/stages/*.html.erb). Never retyped in the component. */
export const v3StepScreens = {
  account: {
    title: "Crea tu acceso",
    label: "Correo electrónico",
    placeholder: "tu@empresa.cl",
    hint: "Te enviamos un código de 6 dígitos y un enlace.",
    action: "Enviarme el código",
    caption: "Aún no necesitas tu clave del SII.",
  },
  platform: {
    title: "Tu negocio",
    label: "Nombre de tu negocio",
    business: "Café Los Aromos",
    addressLead: "Tú y tu equipo entrarán a Ruka en",
    address: "cafe-los-aromos.rukafactura.cl",
    action: "Continuar a conexión SII",
  },
  data: {
    company: "Los Aromos SpA",
    verified: (company: string) => `Acceso verificado a ${company}`,
    /** Example volume of the verified company; the plan is computed from it with `planForVolume`. */
    documents: 164,
    action: "Crear plataforma y traer mis facturas",
    consequence: "Empezaremos a traer las facturas de compra de este mes y los dos anteriores.",
  },
} as const;

/** Copy of the steps section. Step names come from `portal.ts` (V3_PHASES). */
export const v3Steps = {
  id: "como-empiezas",
  title: "Cinco pasos. Ninguno pide tarjeta.",
  lead: "Los dos primeros son elegir una tarea y probarla: no piden cuenta.",
  steps: V3_PHASES.map((phase) => ({ key: phase.key, label: phase.label, text: STEP_TEXT[phase.key] })),
  link: { label: "Ver integraciones del SII", to: "/integraciones" },
  arrival: {
    title: "Tus facturas empiezan a llegar",
    text: "La verificación del SII tarda unos segundos y la primera carga, unos minutos. Trae las compras de este mes y de los dos anteriores, y sigue sola aunque cierres la página.",
    /** The invoices of the hero's example business, arriving. Same documents and totals as the opening scene. */
    invoices: [
      { vendor: "Distribuidora Andina Ltda.", folio: "48213", total: 533_477 },
      { vendor: "Lácteos del Sur S.A.", folio: "90117", total: 221_102 },
      { vendor: "Verduras La Vega SpA", folio: "15820", total: 181_475 },
    ],
  },
} as const;
