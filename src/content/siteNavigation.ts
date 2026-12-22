/**
 * Navigation of the whole site, in one place: the classic Navbar and Footer and the chrome of the V3 landing
 * read these lists, so a page added here shows up everywhere.
 */

export type SiteLink = {
  label: string;
  href: string;
  description?: string;
  featured?: boolean;
  /** Served outside the app (scripts/prices): the browser loads it as another document. */
  outside?: boolean;
};

/** The six products of the platform, in the order of the menu. */
export const productLinks: readonly SiteLink[] = [
  { label: "Registro de compras", href: "/productos/registro-de-compras" },
  { label: "Conciliación automática", href: "/productos/conciliacion-automatica" },
  { label: "Cuentas por pagar", href: "/productos/cuentas-por-pagar" },
  { label: "Costos y margen", href: "/productos/panel-control" },
  { label: "Stock e inventario", href: "/productos/stock" },
  { label: "Facturación electrónica", href: "/productos/facturacion-electronica" },
];

/** The highlighted entry that closes the «Producto» menu. */
export const rukaOneLink: SiteLink = {
  label: "Ruka One",
  href: "/one",
  description: "IA y automatización a medida",
  featured: true,
};

/** «Producto» as the navbar lists it: the platform, then Ruka One. */
export const productMenuLinks: readonly SiteLink[] = [...productLinks, rukaOneLink];

export const industryLinks: readonly SiteLink[] = [
  { label: "Restaurantes", href: "/restaurantes" },
  { label: "Hoteles", href: "/hoteles" },
  { label: "Retail", href: "/retail" },
];

/** Direct links of the navbar, between and after its two menus. */
export const pricingLink: SiteLink = { label: "Precios", href: "/#precios" };
export const blogLink: SiteLink = { label: "Blog", href: "/blog" };
export const aboutLink: SiteLink = { label: "Nosotros", href: "/about" };

export const exploreLinks: readonly SiteLink[] = [
  { label: "Recursos y herramientas", href: "/recursos" },
  { label: "Centro de ayuda", href: "/ayuda" },
  { label: "Desarrolladores", href: "/desarrolladores" },
  { label: "Integraciones", href: "/integraciones" },
  pricingLink,
  ...industryLinks,
];

/** Tools and hubs the V3 footer adds to «Explorar». Apart from `exploreLinks` because the archived home lists those. */
export const resourceLinks: readonly SiteLink[] = [
  { label: "Correo de intercambio SII", href: "/herramientas/consultar-correo-intercambio-sii" },
  { label: "Guías de compras y SII", href: "/guias/compras" },
  { label: "Comparar soluciones", href: "/comparar" },
  { label: "Directorio de proveedores", href: "/proveedores" },
  { label: "Precios mayoristas de hoy", href: "/precios-mayoristas", outside: true },
  { label: "Índice de precios", href: "/indice-precios-restaurantes" },
];

export const oneLinks: readonly SiteLink[] = [
  { label: "Ruka One", href: "/one" },
  { label: "Conversemos", href: "/one/contacto" },
];

export const companyLinks: readonly SiteLink[] = [
  { label: "Para consultoras", href: "/partners" },
  { label: "Para contadores", href: "/contadores" },
  { label: "Seguridad", href: "/seguridad" },
  { label: "Quiénes somos", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Casos de éxito", href: "/casos-de-exito" },
  { label: "Privacidad", href: "/privacy" },
  { label: "Términos", href: "/terms" },
];

/** The sales meeting: a text link wherever the primary action is the self-onboarding. */
export const meetingLink: SiteLink = { label: "Agendar 30 min", href: "/register" };

export type SocialNetwork = "linkedin" | "instagram" | "x";

export const socialLinks: readonly { network: SocialNetwork; label: string; href: string }[] = [
  { network: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/rukaai/" },
  { network: "instagram", label: "Instagram", href: "https://www.instagram.com/ruka__ai/" },
  { network: "x", label: "X", href: "https://x.com/ruka__ai" },
];

export const siteTagline = "Agentes IA que hacen el trabajo operativo entre los sistemas que tu empresa ya usa.";

export const siteAddresses = ["General del Canto 50, Providencia, Santiago", "1209 Orange St., Wilmington, Delaware"] as const;
