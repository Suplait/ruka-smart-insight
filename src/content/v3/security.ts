import { V3_TRUST } from "@/content/v3/portal";

/**
 * Copy of the security section. The facts and the SII advice are the portal's own trust panel
 * (so/_trust_panel.html.erb, via `V3_TRUST`); the three alternatives are the cards of its connection form
 * (connection/_fields.html.erb). The object of the room is the access Ruka gets: what it may do with the key
 * and what it never does.
 */
export const v3Security = {
  id: "seguridad",
  title: "Tu clave del SII sigue siendo tuya.",
  lead: "Ruka solo lee lo que el SII tiene de tu empresa. No emite documentos, no mueve dinero y la clave se guarda cifrada.",
  /** The access card: one row per fact, with the answer the product gives to it. */
  access: {
    title: "Acceso de Ruka a tu SII",
    subtitle: "Lo que puede hacer con tu clave",
    rows: [
      { key: "download", text: V3_TRUST.facts[0].text, state: "Sí", tone: "ok" },
      { key: "ban", text: V3_TRUST.facts[1].text, state: "Nunca", tone: "no" },
      { key: "money", text: "No paga ni transfiere dinero", state: "Nunca", tone: "no" },
      { key: "lock", text: V3_TRUST.facts[2].text, state: "Siempre", tone: "ok" },
    ],
    foot: V3_TRUST.facts[3].text,
  },
  factsTitle: V3_TRUST.title,
  alternativesTitle: "Si prefieres no escribirla",
  alternatives: [
    { key: "certificate", label: "Con certificado digital", detail: "Archivo .p12 o .pfx y su contraseña." },
    { key: "delegate", label: "Que la conecte tu contador", detail: "O quien la tenga. Le enviamos un enlace por correo." },
    { key: "later", label: "Seguir más tarde", detail: "Creas tu plataforma ahora, todavía sin tus facturas." },
  ],
  advice: V3_TRUST.advice,
  whenTitle: "Cuándo te la pedimos",
  when: "Recién en el último paso, cuando ya probaste Ruka. Nunca por correo ni por teléfono.",
  link: { label: "Cómo trata Ruka tus datos", to: "/seguridad" },
} as const;
