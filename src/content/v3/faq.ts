/**
 * The ten questions of the page. One source for the visible `<details>` and for the FAQPage JSON-LD:
 * the answer shown and the answer marked up are the same string, character by character.
 */
export type V3FaqItem = { q: string; a: string };

export const V3_FAQ: readonly V3FaqItem[] = [
  {
    q: "¿Qué es Ruka.ai?",
    a: "Ruka.ai es una plataforma con agentes de IA para las compras y los pagos a proveedores de empresas en Chile. Conectas el SII y los agentes traen tus facturas de compra, te avisan si un proveedor sube el precio, calculan tus costos y arman la nómina de pagos para tu banco. Tú decides en cada paso: Ruka no transfiere dinero.",
  },
  {
    q: "¿Tengo que cambiar mi facturador?",
    a: "No. Sigues emitiendo donde ya lo haces. Y si lo prefieres, Ruka también es facturador de mercado: puedes emitir tus documentos en Ruka.",
  },
  {
    q: "¿Necesito mi clave del SII para probar?",
    a: "No para probar. Eliges una tarea y usas un ejemplo interactivo sin crear cuenta. La clave tributaria de la empresa, un certificado digital o la ayuda de tu contador hacen falta recién en el último paso, cuando quieres ver tus propias facturas.",
  },
  {
    q: "¿Cuánto cuesta Ruka?",
    a: "Los planes parten en $99.990 + IVA al mes y dependen de cuántos documentos de compra recibe tu empresa: Start hasta 200, Core hasta 500 por $249.990 + IVA y Scale hasta 1.200 por $449.990 + IVA. 7 días gratis. Sin tarjeta.",
  },
  {
    q: "¿Qué pasa cuando terminan los 7 días?",
    a: "Activas tu plan con tarjeta, enlace de pago mensual o transferencia. Si no lo activas, puedes seguir viendo tus datos, pero no cambiarlos. No te cobramos nada sin que lo confirmes.",
  },
  {
    q: "¿Qué necesito para ver el detalle por producto?",
    a: "Controlar precios, revisar recepciones, ordenar insumos y costear productos necesitan el detalle de cada factura. Para traerlo, Ruka usa la clave del representante legal o su certificado digital. Pagar proveedores y reunir tus facturas funcionan con la clave de la empresa.",
  },
  {
    q: "¿Ruka paga a mis proveedores?",
    a: "No. Ruka arma la nómina en el formato de tu banco con las facturas que tú eliges. Descargarla no transfiere dinero: pagas tú, en tu banco.",
  },
  {
    q: "¿Cuánto demora en traer mis facturas?",
    a: "La verificación del SII tarda unos segundos y la primera carga, unos minutos. Trae las compras de este mes y de los dos anteriores, y sigue sola aunque cierres la página.",
  },
  {
    q: "¿Y si busco inventario, ventas de mi caja o gastos por cuenta?",
    a: "Esos módulos los armamos contigo. Agendas 30 minutos, te mostramos Ruka con tus datos y definimos el plan. Mientras tanto puedes crear tu plataforma y empezar por tus compras.",
  },
  {
    q: "¿Ruka también automatiza procesos propios de mi empresa?",
    a: "Sí, con Ruka One. Con Ruka One partimos desde un proceso propio de tu empresa y trabajamos contigo para llevarlo a operar sobre tus sistemas y reglas.",
  },
];

/** Copy of the questions section around the list. */
export const v3Faq = {
  id: "preguntas",
  title: "Preguntas antes de empezar con Ruka.",
  help: { lead: "¿Buscas otra respuesta?", label: "Centro de ayuda", to: "/ayuda" },
  /** Shown after the answer of the last question, outside the marked-up text. */
  one: { question: V3_FAQ.length - 1, label: "Ver Ruka One", to: "/one" },
} as const;
