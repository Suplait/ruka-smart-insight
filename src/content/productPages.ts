import type { V3ProductFaq, V3ProductPageContent } from "@/components/v3/marketing/V3ProductPage";
import { V3_OBJECTIVES, V3_OFFER_LONG } from "@/content/v3/portal";

/**
 * The product pages of the menu. Every claim follows what the self-onboarding does today (portal.ts): the agents
 * prepare the work, the visitor decides, and Ruka never moves money. Steps, needs and limits come from the portal.
 */

/** The same answer on every page: how to try it. */
const trialFaq: V3ProductFaq = {
  question: "¿Cómo lo pruebo?",
  answer: `Entras a Ruka, eliges esta tarea y ves un ejemplo antes de conectar nada. ${V3_OFFER_LONG}`,
};

const steps = (key: keyof typeof V3_OBJECTIVES, descriptions: readonly [string, string, string]) =>
  V3_OBJECTIVES[key].how.map((step, index) => ({ actor: step.actor, title: step.text, description: descriptions[index] }));

export const productPages = {
  registro: {
    path: "/productos/registro-de-compras",
    name: "Registro de compras",
    title: "Registro de compras automático desde el SII | Ruka",
    description:
      "Ruka trae tus facturas de compra desde el SII y tu facturador, las ordena por proveedor y agrupa sus productos en insumos. 7 días gratis. Sin tarjeta.",
    h1: "Tus facturas llegan. Ruka las registra.",
    h1Accent: "Ruka las registra.",
    lead: "Conectas el SII y tu facturador. Ruka trae cada factura de compra, la ordena por proveedor y deja sus productos listos para revisar, sin digitar.",
    promise: "La factura es la misma. Lo que desaparece es volver a leerla y copiarla a mano.",
    outcomes: [
      { title: "Todas en una bandeja", description: "Las facturas del SII y de tu facturador, juntas y sin digitar." },
      { title: "Ordenadas por proveedor", description: "Folio, emisión, vencimiento y total de cada compra, a la vista." },
      { title: "Productos en insumos", description: "La IA junta en un insumo lo que compras con distintos nombres." },
    ],
    flowTitle: "Así se registra una compra.",
    flowLead: "Tú haces la conexión una vez. Desde ahí, cada factura nueva llega sola y ordenada.",
    flow: steps("purchases", [
      "Con la clave SII o el certificado digital de tu empresa, y el acceso a tu facturador. Lo haces una sola vez.",
      "Cada factura de compra emitida a tu RUT llega a Ruka con su detalle: proveedor, folio, fechas, montos y productos.",
      "Las compras quedan agrupadas por proveedor y listas para revisar precios, recepciones y pagos.",
    ]),
    needs: V3_OBJECTIVES.purchases.needs,
    limit: V3_OBJECTIVES.purchases.limit,
    faqs: [
      { question: "¿Qué es el registro automático de compras?", answer: "Es reunir cada factura de compra con su proveedor, folio, fechas, montos y productos sin que tu equipo la digite. Ruka lo hace con las facturas que llegan desde el SII y tu facturador." },
      { question: "¿Desde dónde trae Ruka mis facturas de compra?", answer: "Desde el SII y desde tu facturador. Conectas ambos una vez y Ruka reúne cada factura de compra en una sola bandeja, sin digitarlas." },
      { question: "¿Qué necesito para ver el detalle por producto?", answer: "La clave SII del representante legal o su certificado digital. Con eso Ruka lee los productos, cantidades y precios de cada factura." },
      { question: "¿Qué hace la IA con mis productos?", answer: "Junta en un solo insumo lo que compras con nombres distintos, por ejemplo el mismo tomate de tres proveedores. Así comparas precios por unidad y no por envase." },
      { question: "¿Esto reemplaza el Registro de Compras y Ventas del SII?", answer: "No. Ruka usa la información que el SII ya tiene de tus compras y la ordena para tu operación. No reemplaza las obligaciones tributarias de tu empresa." },
      trialFaq,
    ],
    image: "/ruka-agentes-ia-operaciones-og.png",
    imageAlt: "Registro automático de facturas de compra desde el SII con Ruka",
    scene: { task: "purchases" },
    objective: "purchases",
  },
  conciliacion: {
    path: "/productos/conciliacion-automatica",
    name: "Conciliación automática",
    title: "Conciliación de facturas con recepción y precios | Ruka",
    description:
      "Ruka compara cada factura con lo que llegó y con el precio que acordaste. Si falta algo o el precio no cumple, retiene el pago antes de pagar. 7 días gratis.",
    h1: "Factura, recepción y precio. Ruka revisa que todo calce.",
    h1Accent: "Ruka revisa que todo calce.",
    lead: "Anotas lo que llegó en cada entrega y registras tus acuerdos de precio. Ruka compara la factura con ambos y, si algo no calza, retiene el pago y te muestra la diferencia.",
    promise: "Tu equipo deja de revisar cada compra y se concentra solo en las diferencias reales.",
    outcomes: [
      { title: "Recepción contra factura", description: "Lo facturado y lo que realmente llegó, producto por producto." },
      { title: "Precio contra acuerdo", description: "Cada compra comparada con el precio que pactaste con tu proveedor." },
      { title: "Pago retenido", description: "Una factura con diferencias no entra en la nómina sin que la veas." },
    ],
    flowTitle: "Así se concilia una compra.",
    flowLead: "La factura llega sola. Tu equipo solo anota lo que recibió; el cruce lo hace Ruka.",
    flow: steps("reception", [
      "Ruka trae desde el SII la factura de cada entrega, con sus productos y cantidades facturadas.",
      "Quien recibe anota cuánto llegó. Si faltó algo, queda registrado junto a la factura, con quién lo anotó.",
      "Si llegó menos de lo facturado o el precio no cumple tu acuerdo, la factura queda retenida y fuera de la nómina.",
    ]),
    needs: [...V3_OBJECTIVES.reception.needs, "Tus acuerdos de precio con proveedores, si los tienes"],
    limit: V3_OBJECTIVES.reception.limit,
    faqs: [
      { question: "¿Qué es conciliar una factura de compra?", answer: "Es comparar lo que te cobra el proveedor con lo que recibiste y con el precio que acordaste, antes de pagarle. Si algo no calza, queda una diferencia por resolver con el proveedor." },
      { question: "¿Qué compara Ruka en cada compra?", answer: "La factura contra lo que tu equipo anotó al recibir y contra el precio acordado con el proveedor, cuando registraste ese acuerdo." },
      { question: "¿Quién anota lo que llegó?", answer: "Tu equipo, al recibir la entrega. Ruka ya trae la factura, así que solo hay que anotar las cantidades recibidas." },
      { question: "¿Qué pasa cuando hay una diferencia?", answer: "Ruka retiene el pago de esa factura y la deja marcada con la diferencia. La resuelves con tu proveedor; si el precio no cumple el acuerdo, la IA le puede avisar." },
      { question: "¿Conciliar facturas es lo mismo que conciliar el banco?", answer: "No. Aquí se compara lo que cobra el proveedor con lo que llegó y con el precio acordado. Ruka no se conecta a tu banco ni concilia sus movimientos." },
      trialFaq,
    ],
    image: "/ruka-agentes-ia-operaciones-og.png",
    imageAlt: "Conciliación de facturas con recepción y precio acordado en Ruka",
    scene: { task: "reception" },
    objective: "reception",
  },
  cuentas: {
    path: "/productos/cuentas-por-pagar",
    name: "Cuentas por pagar",
    title: "Automatiza cuentas por pagar y pagos a proveedores | Ruka",
    description:
      "Eliges qué facturas pagar y Ruka arma la nómina en el formato de tu banco, lista para subir. Las facturas con diferencias quedan fuera. 7 días gratis.",
    h1: "Deja el pago a proveedores listo para el banco.",
    h1Accent: "listo para el banco.",
    lead: "Ruka junta tus deudas por proveedor, deja fuera las facturas retenidas por recepción o precio y arma el archivo que subes a tu banco.",
    promise: "Seleccionas las facturas y descargas la nómina. El pago lo autorizas tú, en tu banco.",
    outcomes: [
      { title: "Deudas por proveedor", description: "Lo pendiente, con vencimiento y saldo de cada factura." },
      { title: "Solo lo que se puede pagar", description: "Las facturas retenidas no entran en la nómina por error." },
      { title: "Nómina en un clic", description: "El archivo masivo en el formato que pide tu banco." },
    ],
    flowTitle: "Así preparas el pago a proveedores.",
    flowLead: "Ruka ordena lo pendiente y arma el archivo. La decisión de qué pagar sigue siendo tuya.",
    flow: steps("payments", [
      "Reúne tus facturas de compra por proveedor, con vencimiento y saldo, y marca las que tienen una diferencia pendiente.",
      "Marcas las facturas de esta semana. Las retenidas por recepción o precio no se pueden incluir sin revisarlas.",
      "Descargas la nómina en el formato de tu banco, la subes y autorizas el pago allí.",
    ]),
    needs: V3_OBJECTIVES.payments.needs,
    limit: V3_OBJECTIVES.payments.limit,
    faqs: [
      { question: "¿Qué es una nómina de pago a proveedores?", answer: "Es el archivo con los pagos que vas a hacer: cada proveedor, su cuenta bancaria y el monto. Ruka lo arma en el formato de tu banco con las facturas que eliges; tú lo subes y autorizas el pago allí." },
      { question: "¿Ruka paga desde mi cuenta bancaria?", answer: "No. Ruka arma la nómina en el formato de tu banco. Tu equipo la descarga, la sube y autoriza el pago en el banco." },
      { question: "¿Qué pasa con una factura que tiene una diferencia?", answer: "Queda retenida con su motivo, faltante en la recepción o precio fuera del acuerdo, y no entra en la nómina como si estuviera lista." },
      { question: "¿Qué datos necesito de mis proveedores?", answer: "La cuenta bancaria de cada proveedor. Las facturas llegan desde el SII, así que no tienes que digitarlas." },
      { question: "¿Tengo que cambiar de banco?", answer: "No. Ruka arma el archivo en el formato que tu banco ya acepta para pagos masivos." },
      trialFaq,
    ],
    image: "/ruka-agentes-ia-operaciones-og.png",
    imageAlt: "Nómina de pago a proveedores lista para el banco en Ruka",
    scene: { task: "payments" },
    objective: "payments",
  },
  panel: {
    path: "/productos/panel-control",
    name: "Control de costos y margen",
    title: "Control de costos y margen por producto | Ruka",
    description:
      "Ruka costea cada producto o receta con los precios reales de tus compras y te muestra cuánto te deja con tu precio de venta. 7 días gratis. Sin tarjeta.",
    h1: "Ve cuánto te deja cada producto, sin rehacer planillas.",
    h1Accent: "sin rehacer planillas.",
    lead: "Ruka toma los precios de tus facturas de compra, costea cada producto o receta con sus ingredientes y te muestra cuánto te deja con tu precio de venta.",
    promise: "Cuando sube un insumo, ves qué productos toca. Sin esperar el cierre de mes ni rehacer la planilla.",
    outcomes: [
      { title: "Costos con tus compras", description: "Cada costo usa el último precio que pagaste por el insumo." },
      { title: "Margen por unidad", description: "Tu precio de venta contra el costo, en un solo número." },
      { title: "Alzas a la vista", description: "Ves qué insumo subió y qué productos se encarecieron." },
    ],
    flowTitle: "Así se calcula tu margen.",
    flowLead: "Los precios salen de tus compras. Tú solo pones el precio de venta.",
    flow: steps("recipes", [
      "Con los ingredientes y cantidades de cada producto, Ruka usa los precios de tus facturas para costear una unidad.",
      "Escribes cuánto lo vendes. Si cambias el precio, el cálculo se actualiza al instante.",
      "Ves el costo, el margen por unidad y su peso sobre la venta neta, producto por producto.",
    ]),
    needs: V3_OBJECTIVES.recipes.needs,
    limit: V3_OBJECTIVES.recipes.limit,
    faqs: [
      { question: "¿Tengo que actualizar los costos a mano?", answer: "No. Ruka usa los precios de tus facturas de compra. Cuando un insumo sube, el costo de los productos que lo usan se recalcula." },
      { question: "¿Qué necesito para costear un producto?", answer: "Los ingredientes y cantidades de cada producto y tu precio de venta. Los precios de compra llegan desde tus facturas." },
      { question: "¿El margen que muestra es mi utilidad?", answer: "No. Es lo que deja cada venta sobre el costo de sus insumos. Tu utilidad final también depende de sueldos, arriendo y otros gastos." },
      { question: "¿Sirve si no tengo un restaurante?", answer: "Sí. Funciona con cualquier producto que se arme con insumos que compras: un plato, un kit de retail o un servicio de hotel." },
      trialFaq,
    ],
    image: "/ruka-agentes-ia-operaciones-og.png",
    imageAlt: "Costo y margen por producto calculado con tus compras en Ruka",
    scene: { task: "recipes" },
    objective: "recipes",
  },
  stock: {
    path: "/productos/stock",
    name: "Control de stock e inventario",
    title: "Inventario teórico y control de stock | Ruka",
    description:
      "Ruka calcula cuánto debería quedar de cada insumo con tus compras y lo que consume cada venta, y lo compara con tus conteos. Diferencias valorizadas.",
    h1: "Lo que debería haber, contra lo que cuentas.",
    h1Accent: "contra lo que cuentas.",
    lead: "Con tus compras y lo que consume cada venta, Ruka calcula cuánto debería quedar de cada insumo y lo compara con tus conteos físicos.",
    promise: "La diferencia deja de ser una sospecha: aparece valorizada, insumo por insumo, ordenada por plata.",
    outcomes: [
      { title: "Esperado", description: "Tus compras menos el consumo de lo que vendes." },
      { title: "Real", description: "Tus conteos físicos y ajustes, insumo por insumo." },
      { title: "Diferencias", description: "Valorizadas y ordenadas por plata, para saber dónde mirar." },
    ],
    flowTitle: "Así se calcula tu inventario teórico.",
    flowLead: "Cada compra suma, cada venta resta y tu conteo dice cuánto hay de verdad.",
    flow: [
      { actor: "ruka", title: "Suma lo que compras", description: "Cada factura de compra suma las unidades del insumo que trae, en su unidad de medida." },
      { actor: "ruka", title: "Resta lo que vendes", description: "Cada venta descuenta los insumos de su receta, según la relación de cada producto con sus insumos." },
      { actor: "you", title: "Cuentas lo que hay", description: "Ingresas tu conteo físico. Ruka valoriza la diferencia y te muestra los faltantes y sobrantes." },
    ],
    needs: ["Tus ventas, desde tu punto de venta", "La relación de cada producto con sus insumos", "Tus conteos físicos"],
    limit: "Es un potenciador que se activa en tu cuenta. El conteo físico sigue siendo la referencia real de lo que tienes.",
    faqs: [
      { question: "¿Qué es el inventario teórico?", answer: "Es cuánto debería quedar de cada insumo según lo que compraste y lo que consumieron tus ventas. Compararlo con tu conteo muestra faltantes y sobrantes." },
      { question: "¿Qué necesito para usarlo?", answer: "Tus ventas, la relación de cada producto con sus insumos y tus conteos físicos. Se activa en tu cuenta como un potenciador." },
      { question: "¿Cómo se ordenan las diferencias?", answer: "Por plata: primero los insumos donde la diferencia vale más, para que revises donde más importa." },
      { question: "¿Reemplaza mi conteo de bodega?", answer: "No. El conteo es la referencia real. El inventario teórico te dice cuánto debería haber para que la diferencia se vea." },
      trialFaq,
    ],
    image: "/ruka-agentes-ia-operaciones-og.png",
    imageAlt: "Inventario teórico contra conteo físico en Ruka",
    scene: { module: "inventory" },
  },
} satisfies Record<string, V3ProductPageContent>;
