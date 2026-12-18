import { V3_TRUST } from "@/content/v3/portal";

/** Host of the self-onboarding portal: the only place where the SII key is ever typed. */
const PORTAL_HOST = "app.rukafactura.cl";

/**
 * Copy of the security section. The four facts and the SII advice are the portal's own trust panel
 * (so/_trust_panel.html.erb, via `V3_TRUST`); the three alternatives are the cards of its connection form
 * (connection/_fields.html.erb).
 */
export const v3Security = {
  id: "seguridad",
  title: "Tu clave del SII sigue siendo tuya.",
  lead: {
    before: "La escribes solo en una dirección que termina en ",
    domain: "rukafactura.cl",
    after: ". Nunca en esta página, por correo ni por teléfono.",
  },
  /** The address bar drawn as the one object of the room. Decorative: the rule is said in the lead. */
  address: { scheme: "https://", sub: "app.", domain: "rukafactura.cl", path: "/selfonboarding" },
  /** so/_trust_panel.html.erb — «Estás en <host>. Nunca te pediremos claves por correo ni teléfono.» */
  hostLine: { before: "Estás en ", host: PORTAL_HOST, after: ". Nunca te pediremos claves por correo ni teléfono." },
  factsTitle: V3_TRUST.title,
  facts: V3_TRUST.facts,
  alternativesTitle: "Si prefieres no escribirla",
  alternatives: [
    { key: "certificate", label: "Con certificado digital", detail: "Archivo .p12 o .pfx y su contraseña." },
    { key: "delegate", label: "Que la conecte tu contador", detail: "O quien la tenga. Le enviamos un enlace por correo." },
    { key: "later", label: "Seguir más tarde", detail: "Creas tu plataforma ahora, todavía sin tus facturas." },
  ],
  advice: V3_TRUST.advice,
  when: "La clave se pide recién en el último paso.",
  link: { label: "Cómo trata Ruka tus datos", to: "/seguridad" },
} as const;
