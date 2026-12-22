/**
 * Copy of the clients room. Only what this site already publishes: the quote, both figures and the four supporters
 * come from the previous home page (retired in December 2026). The billers now live in
 * the integrations map (src/content/v3/integrations.ts).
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
  supporters: {
    title: "Con el apoyo de",
    items: [
      { name: "Microsoft", logo: "/microsoft-560.webp", width: 560, height: 120, ink: true },
      { name: "500 Global", logo: "/500logo.png", width: 350, height: 351, ink: false },
      { name: "Start-Up Chile", logo: "/supporters/startup-chile.svg", width: 254, height: 23, ink: true },
      { name: "CORFO", logo: "/logocorfo.png", width: 500, height: 146, ink: true },
    ],
  },
} as const;
