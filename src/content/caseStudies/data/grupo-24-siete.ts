import type { CaseStudy } from "../types";

export default {
  slug: "grupo-24-siete",
  status: "published",
  clientName: "Grupo 24 Siete",
  clientLegalName: "Grupo 24 Siete SpA",
  industry: "Retail de conveniencia",
  location: "Chile",
  title: "Cómo Grupo 24 Siete ordenó las compras de tres locales",
  subtitle: "Pasaron de buscar costos entre archivadores a revisar compras, vencimientos y notas de crédito desde un mismo lugar.",
  metaTitle: "Grupo 24 Siete: compras de tres locales con Ruka",
  metaDescription: "Conoce cómo Grupo 24 Siete centralizó las compras de tres razones sociales y configuró 115 condiciones de pago con Ruka.",
  socialImage: { src: "/casos-de-exito/grupo-24-siete-og.png", alt: "Grupo 24 Siete: tres locales y 115 condiciones de pago con Ruka" },
  heroMetrics: [
    { value: "3", label: "Locales", description: "Con compras y recepciones en cada local." },
    { value: "3", label: "Razones sociales", description: "Con sus compras visibles desde una plataforma." },
    { value: "115", label: "Condiciones de pago", description: "Configuradas según proveedor y razón social." },
  ],
  challenge: {
    headline: "Cuando el costo cambia y la factura sigue en papel",
    paragraphs: [
      "Cada local recibía mercadería por su cuenta. Las facturas se acumulaban y revisar el costo anterior de un producto implicaba volver al archivador. Mientras tanto, el precio de venta podía quedarse atrás.",
      "Los plazos de crédito variaban por proveedor y razón social. El equipo también necesitaba comprobar qué había llegado a bodega antes de aceptar una factura.",
    ],
  },
  solution: {
    headline: "Una vista común para las compras, con control en cada local",
    paragraphs: [
      "Grupo 24 Siete reunió los documentos de compra de sus tres razones sociales en Ruka y estandarizó su catálogo para consultar el costo por producto.",
      "Configuró condiciones de contado y crédito para saber qué pago vencía y cuándo. El equipo definió además un flujo para que cada local verificara la recepción antes de dar el acuse comercial.",
    ],
    features: ["Compras por razón social", "Costos por producto", "Vencimientos por proveedor"],
  },
  testimonial: {
    quote: "Como ya los pillamos, yo les he hecho seguimiento y ya no me están anulando la factura... Y si no fuera por Ruka, ni pendiente.",
    authorName: "Zurisadai García",
    authorRole: "Socia y administradora de Grupo 24 Siete",
  },
  results: {
    headline: "De buscar papeles a revisar con evidencia",
    items: [
      { title: "Costos a mano", detail: "El equipo consulta el costo de un producto en Ruka cuando necesita revisar el precio de venta." },
      { title: "Pagos más previsibles", detail: "Las 115 condiciones configuradas distinguen compras al contado y créditos según lo acordado." },
      { title: "Seguimiento de notas de crédito", detail: "Al comparar facturas con sus notas de crédito, el grupo pudo identificar anulaciones recurrentes y darles seguimiento." },
    ],
  },
  related: [
    { label: "Registro de compras desde el SII", href: "/productos/registro-de-compras" },
    { label: "Costos y margen por producto", href: "/productos/panel-control" },
    { label: "Cuentas por pagar y vencimientos", href: "/productos/cuentas-por-pagar" },
    { label: "Cómo revisar la nota de crédito de un proveedor", href: "/guias/compras/nota-credito-proveedor" },
    { label: "Ruka para retail", href: "/retail" },
  ],
  cta: {
    headline: "¿También administras compras para más de un local?",
    buttonText: "Ver Ruka en mi operación",
    destination: "/register",
  },
  datePublished: "2026-12-15",
} satisfies CaseStudy;
