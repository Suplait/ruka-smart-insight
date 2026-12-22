import type { CaseStudy } from "../types";

export default {
  slug: "chile-nativo-travel",
  status: "published",
  clientName: "Chile Nativo Travel",
  clientLegalName: "Chile Nativo Travel SpA",
  industry: "Turismo y expedición",
  location: "Puerto Natales y Torres del Paine",
  title: "Cómo Chile Nativo Travel ordenó sus compras",
  subtitle: "De guardar facturas en papel hasta fin de temporada a registrar las compras entre Puerto Natales y Torres del Paine desde Ruka.",
  metaTitle: "Chile Nativo Travel: compras en terreno con Ruka",
  metaDescription: "Cómo Chile Nativo Travel conectó tres razones sociales y registró más de 570 recepciones de facturas entre Puerto Natales y Torres del Paine.",
  socialImage: {
    src: "/casos-de-exito/chile-nativo-travel-og.png",
    alt: "Chile Nativo Travel: compras en temporada entre Puerto Natales y Torres del Paine",
  },
  heroMetrics: [
    { value: "3", label: "Razones sociales", description: "Con sus documentos de compra centralizados en Ruka." },
    { value: "571", label: "Recepciones", description: "Recepciones de facturas registradas del 22 de septiembre al 15 de diciembre de 2026." },
    { value: "626", label: "Fotos procesadas", description: "Procesamientos de fotos de documentos de compra en ese mismo período." },
  ],
  challenge: {
    headline: "Al mediodía salía la camioneta. Las facturas podían esperar meses.",
    paragraphs: [
      "Cada mañana, el equipo recorría Puerto Natales para comprar verduras, abarrotes y materiales de ferretería. A las 12:00 cargaba la camioneta que abastecía al camping y la cocina en Torres del Paine. Digitar cada producto antes de salir no cabía en esa ventana.",
      "Los papeles quedaban en archivadores y las rendiciones, en planillas. Al final de la temporada, reconstruir cuánto se había gastado cada mes implicaba volver a revisar factura por factura.",
    ],
  },
  solution: {
    headline: "Recepciones digitales para seguir comprando en terreno",
    paragraphs: [
      "El equipo conectó sus tres razones sociales al SII mediante Ruka. Así pudo revisar las facturas electrónicas con sus ítems desglosados y registrar la recepción sin volver a digitar cada línea.",
      "Para los comprobantes que recibían en papel, comenzaron a subir fotos desde el celular. El equipo de administración podía consultar las compras y registrar pagos y acuses comerciales en el mismo lugar.",
    ],
    features: ["Recepción digital", "Fotos desde el celular", "Pagos y acuses comerciales"],
  },
  testimonial: {
    quote: "Revisar factura por factura física a final de temporada es donde nos cruzamos con datos como: ‘chuta, nos pasamos en los gastos en tal mes y ni siquiera supimos por qué’",
    authorName: "Claudio",
    authorRole: "Adquisiciones y Logística, Chile Nativo Travel",
  },
  results: {
    headline: "Compras visibles mientras la temporada sigue en marcha",
    items: [
      { title: "Recepciones en un solo lugar", detail: "El equipo puede consultar los documentos registrados sin esperar a reunir las carpetas de fin de temporada." },
      { title: "Seguimiento de pagos", detail: "El equipo creó 297 registros de pago en ese período." },
      { title: "Acuses desde el mismo flujo", detail: "En ese período se registraron 157 acuses comerciales en el SII desde Ruka." },
    ],
  },
  related: [
    { label: "Registro de compras desde el SII", href: "/productos/registro-de-compras" },
    { label: "Cuentas por pagar a proveedores", href: "/productos/cuentas-por-pagar" },
    { label: "Recepción, revisión y acuse de recibo en el SII", href: "/guias/compras/recepcion-revision-acuse-sii" },
  ],
  cta: {
    headline: "¿Tu equipo también compra en terreno?",
    buttonText: "Ver Ruka en mi operación",
    destination: "/register",
  },
  datePublished: "2026-12-17",
} satisfies CaseStudy;
