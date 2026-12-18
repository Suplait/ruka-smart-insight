/**
 * Copy of the clients room. Only what this site already publishes: the quote and both figures are textual from
 * src/pages/LandingV2.tsx; the billers are the «Documentos» family of src/pages/Integraciones.tsx:14-19; the
 * supporters are the four of LandingV2's «Con el apoyo de».
 */
export const v3Clients = {
  id: "clientes",
  title: "Empresas que operan con Ruka.",
  figures: [
    { value: "+300", label: "empresas" },
    { value: "+5M", label: "registros operativos procesados" },
  ],
  quote: "Información inmediata de volúmenes de compra, evolución de precios y control de pagos. Ahorro de HH en planillas.",
  author: { name: "Hernan Sugg", role: "Socio, Barbazul" },
  cases: { label: "Ver casos de éxito", to: "/casos-de-exito" },
  billers: {
    title: "Funciona con el SII y con tu facturador.",
    names: ["SII", "Ingefactura", "eBill", "iDTECloud", "DTEiGlobal", "Facturacion.cl"],
    link: { label: "Ver integraciones", to: "/integraciones" },
  },
  supporters: {
    title: "Con el apoyo de",
    items: [
      { name: "Microsoft", logo: "/microsoft2.png", width: 1644, height: 351, ink: true },
      { name: "500 Global", logo: "/500logo.png", width: 350, height: 351, ink: false },
      { name: "Start-Up Chile", logo: "/supporters/startup-chile.svg", width: 254, height: 23, ink: true },
      { name: "CORFO", logo: "/logocorfo.png", width: 500, height: 146, ink: true },
    ],
  },
} as const;
