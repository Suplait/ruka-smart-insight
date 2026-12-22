import type { V3ProductFaq } from "@/components/v3/marketing/V3ProductPage";
import type { V3Industry } from "@/content/v3/industries";
import { V3_OFFER_LONG, contactThreshold } from "@/content/v3/portal";
import { count } from "@/components/v3/ui/v3Format";
import type { V3Objective } from "@/utils/v3Onboarding";

/** The worked example of an industry: figures a sheet of the product can show. */
export type V3IndustryExample =
  | { kind: "units"; rows: readonly { label: string; value: string; share: number }[] }
  | { kind: "routes"; rows: readonly { from: string; to: string }[] }
  | { kind: "count"; expected: { label: string; value: string }; received: { label: string; value: string } };

export type V3IndustryPageContent = {
  industry: V3Industry;
  path: string;
  /** «Ruka para restaurantes»: the trail and the WebPage name. */
  name: string;
  title: string;
  description: string;
  features: readonly string[];
  h1: string;
  h1Accent: string;
  lead: string;
  /** The task the hero shows and the self-onboarding opens on. */
  objective: V3Objective;
  /** The six tasks, in the order this business meets them. */
  tasks: readonly V3Objective[];
  tasksTitle: string;
  tasksLead: string;
  process: {
    title: string;
    lead: string;
    steps: readonly { title: string; text: string }[];
    example: V3IndustryExample;
    exampleNote: string;
    limit: string;
    link: { label: string; to: string };
    /** The published case of this industry, if there is one. */
    caseLink?: { label: string; to: string };
  };
  faqs: readonly V3ProductFaq[];
};

const trialFaq: V3ProductFaq = {
  question: "¿Cómo lo pruebo?",
  answer: `Entras a Ruka, eliges una tarea y ves un ejemplo antes de conectar nada. ${V3_OFFER_LONG}`,
};

const scaleFaq = (business: string): V3ProductFaq => ({
  question: `¿Sirve para ${business} con varios locales?`,
  answer: `Sí. Si tienes varios locales o más de ${count(contactThreshold())} documentos al mes, conversamos contigo para dejar todo conectado desde el primer día.`,
});

const paymentsFaq: V3ProductFaq = {
  question: "¿Ruka paga a mis proveedores?",
  answer: "No. Ruka arma la nómina en el formato de tu banco con las facturas que eliges. Descargarla no transfiere dinero: el pago lo autorizas tú, en tu banco.",
};

export const industryPages = {
  restaurantes: {
    industry: "restaurantes",
    path: "/restaurantes",
    name: "Ruka para restaurantes",
    title: "Agentes de IA para restaurantes: compras, costos y pagos | Ruka",
    description:
      "Ruka trae las facturas de tu restaurante desde el SII, controla precios y recepciones, costea tus recetas y prepara la nómina de proveedores. 7 días gratis.",
    features: ["Facturas de compra desde el SII", "Control de precios", "Recepción de mercadería", "Costo de recetas", "Nómina de pago a proveedores"],
    h1: "Agentes de IA para las compras de tu restaurante.",
    h1Accent: "de tu restaurante.",
    lead: "Ruka trae tus facturas del SII, revisa que cada proveedor cobre lo acordado y entregue lo facturado, costea tus recetas y deja lista la nómina de pagos. El agente prepara; tú decides.",
    objective: "recipes",
    tasks: ["recipes", "prices", "supplies", "reception", "purchases", "payments"],
    tasksTitle: "Seis tareas de la cocina hacia atrás.",
    tasksLead: "Empiezas por la que más tiempo te quita. Las demás se suman cuando quieras.",
    process: {
      title: "La misma cocina. Distintos nombres en cada factura.",
      lead: "Un proveedor vende la caja; otro, el kilo. Antes de decidir a quién comprar, necesitas comparar por la misma unidad.",
      steps: [
        { title: "Recibir", text: "La compra llega con su factura y su presentación. Tu equipo anota lo que recibió y si faltó algo." },
        { title: "Agrupar", text: "La IA junta en un insumo lo que cada proveedor llama distinto, con su unidad y su equivalencia. La caja y la bolsa dejan de mezclarse." },
        { title: "Decidir", text: "Comparas el precio por kilo y su variación antes de cambiar de proveedor o de actualizar el costo de una receta." },
      ],
      example: {
        kind: "units",
        rows: [
          { label: "Caja · 4 kg · $12.000", value: "$3.000 / kg", share: 0.9375 },
          { label: "Bolsa · 2 kg · $6.400", value: "$3.200 / kg", share: 1 },
        ],
      },
      exampleNote: "Una caja de 4 kg a $12.000 netos sale a $3.000 el kilo; una bolsa de 2 kg a $6.400, a $3.200. El precio del envase no dice cuál cuesta menos.",
      limit: "El rendimiento de una receta y las mermas necesitan sus propios datos. Comparar compras no los inventa.",
      link: { label: "Comparar mis formatos de compra", to: "/herramientas/costo-unitario" },
    },
    faqs: [
      { question: "¿Puedo costear mis recetas con Ruka?", answer: "Sí. Con los ingredientes y cantidades de cada plato, Ruka usa los precios de tus facturas de compra para calcular su costo y lo que te deja con tu precio de venta." },
      { question: "¿Cómo sé si un proveedor me subió el precio?", answer: "Registras tu acuerdo de precio. Si una compra no lo cumple, Ruka bloquea el pago de esa factura y la IA le avisa a tu proveedor." },
      { question: "¿Tengo que cambiar mi punto de venta?", answer: "No. Ruka parte por las facturas que ya están en el SII. Tu punto de venta sigue igual." },
      scaleFaq("un restaurante"),
      paymentsFaq,
      trialFaq,
    ],
  },
  hoteles: {
    industry: "hoteles",
    path: "/hoteles",
    name: "Ruka para hoteles",
    title: "Agentes de IA para hoteles: compras, recepción y pagos | Ruka",
    description:
      "Ruka ordena las compras de tu hotel desde el SII, revisa recepciones y precios acordados y prepara la nómina de proveedores. 7 días gratis. Sin tarjeta.",
    features: ["Facturas de compra desde el SII", "Recepción de mercadería", "Control de precios", "Costo de recetas", "Nómina de pago a proveedores"],
    h1: "Agentes de IA para las compras de tu hotel.",
    h1Accent: "de tu hotel.",
    lead: "Cocina, housekeeping y mantención compran a distintos proveedores. Ruka trae cada factura del SII, revisa lo que llegó y el precio acordado, y deja lista la nómina de pagos.",
    objective: "payments",
    tasks: ["payments", "reception", "prices", "purchases", "supplies", "recipes"],
    tasksTitle: "Seis tareas detrás de cada habitación lista.",
    tasksLead: "Empiezas por la que más tiempo te quita. Las demás se suman cuando quieras.",
    process: {
      title: "Una compra para el desayuno no cuenta la misma historia que una de mantención.",
      lead: "Cuando varias áreas compran, el total del mes no basta. Necesitas saber a qué operación corresponde cada gasto.",
      steps: [
        { title: "Identificar", text: "Revisa la sociedad, el proveedor y el documento. Una propiedad y una sociedad pueden ser contextos distintos." },
        { title: "Clasificar", text: "Asigna cada compra al área que la usa según las reglas del hotel: cocina, housekeeping o mantención, por ejemplo." },
        { title: "Revisar", text: "Contrasta recepción, pendientes y costos por área. Contabilidad recibe información con su origen, no una planilla que hay que reconstruir." },
      ],
      example: {
        kind: "routes",
        rows: [
          { from: "Alimentos", to: "Cocina" },
          { from: "Amenidades", to: "Housekeeping" },
          { from: "Repuestos", to: "Mantención" },
        ],
      },
      exampleNote: "Una factura de alimentos corresponde a cocina; otra, de amenidades, a housekeeping. Si una compra abastece a más de un área, acuerda el criterio de reparto antes de comparar costos.",
      limit: "Las conexiones con otros sistemas del hotel se revisan sistema por sistema. Ninguna se da por disponible solo por tratarse de un hotel.",
      link: { label: "Ordenar la entrega a contabilidad", to: "/guias/compras/clasificacion-compras-entrega-contable" },
    },
    faqs: [
      { question: "¿Ruka sirve para un hotel con restaurante?", answer: "Sí. Las compras de cocina, housekeeping y mantención llegan desde el SII como cualquier factura, y puedes costear los platos del restaurante con sus recetas." },
      { question: "¿Qué pasa si llega menos de lo facturado?", answer: "Quien recibe anota cuánto llegó. Si falta algo, Ruka retiene el pago de esa factura hasta que lo resuelvas con tu proveedor." },
      { question: "¿Tengo que cambiar los sistemas del hotel?", answer: "No. Ruka parte por las facturas que ya están en el SII. Si necesitas conectar otro sistema, lo revisamos contigo." },
      scaleFaq("un hotel"),
      paymentsFaq,
      trialFaq,
    ],
  },
  retail: {
    industry: "retail",
    path: "/retail",
    name: "Ruka para retail",
    title: "Agentes de IA para retail: compras, recepción y pagos | Ruka",
    description:
      "Ruka trae tus facturas del SII, compara lo que llega en cada entrega con lo facturado, controla precios y prepara la nómina de proveedores. 7 días gratis.",
    features: ["Facturas de compra desde el SII", "Recepción de mercadería", "Control de precios", "Comparación de proveedores", "Nómina de pago a proveedores"],
    h1: "Agentes de IA para las compras de tu negocio retail.",
    h1Accent: "de tu negocio retail.",
    lead: "Una compra llega en cajas y termina en distintas sucursales. Ruka trae cada factura del SII, revisa lo que llegó y el precio acordado, y prepara el pago solo de lo que corresponde.",
    objective: "reception",
    tasks: ["reception", "prices", "payments", "purchases", "supplies", "recipes"],
    tasksTitle: "Seis tareas entre el proveedor y tu góndola.",
    tasksLead: "Empiezas por la que más tiempo te quita. Las demás se suman cuando quieras.",
    process: {
      title: "Lo que llegó a cada local importa tanto como lo que dice la factura.",
      lead: "Una compra puede venir en cajas y terminar en distintas sucursales. El control empieza antes de preparar el pago.",
      steps: [
        { title: "Revisar", text: "Identifica empresa, documento y destino de la compra. Contrasta cantidad y formato contra lo que pediste." },
        { title: "Recibir", text: "Anota lo que llegó y deja registrados los faltantes junto a la factura, para que nadie tenga que perseguirlos después." },
        { title: "Preparar", text: "Las facturas con diferencias quedan retenidas. Con el resto armas la nómina para tu banco y autorizas el pago allí." },
      ],
      example: {
        kind: "count",
        expected: { label: "10 cajas × 12", value: "120" },
        received: { label: "Si falta una caja", value: "108" },
      },
      exampleNote: "Diez cajas de doce unidades son 120 unidades solo si ese es el formato que llegó. Si llegó una caja menos, se anota la diferencia antes de dar por completa la recepción.",
      limit: "El efecto sobre el stock depende de los módulos activos en tu cuenta. Descargar una nómina no mueve dinero.",
      link: { label: "Ver cómo se registra una recepción", to: "/ayuda/registrar-recepcion" },
      caseLink: { label: "Cómo Grupo 24 Siete ordenó las compras de tres locales", to: "/casos-de-exito/grupo-24-siete" },
    },
    faqs: [
      { question: "¿Cómo controlo lo que llega a cada local?", answer: "Quien recibe anota cuánto llegó de cada producto. Ruka lo compara con la factura y, si falta algo, retiene el pago hasta que lo resuelvas con tu proveedor." },
      { question: "¿Puedo comparar precios entre proveedores?", answer: "Sí. La IA junta en un insumo lo que cada proveedor llama distinto, así comparas el precio por unidad y no por caja o envase." },
      { question: "¿Tengo que cambiar mi punto de venta?", answer: "No. Ruka parte por las facturas que ya están en el SII. Tu punto de venta sigue igual." },
      scaleFaq("un retail"),
      paymentsFaq,
      trialFaq,
    ],
  },
} satisfies Record<V3Industry, V3IndustryPageContent>;
