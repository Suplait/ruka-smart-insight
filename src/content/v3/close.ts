import { count } from "@/components/v3/ui/v3Format";
import { contactThreshold } from "@/content/v3/portal";

/**
 * The invoice of the hero, back under the light. Same document and same figures as the opening scene
 * (net $448.300 + 19 % VAT $85.177 = $533.477); only what a glance needs.
 */
export const v3CloseInvoice = {
  issuer: "Distribuidora Andina Ltda.",
  issuerRut: "77215340-6",
  receiver: "Los Aromos SpA",
  folio: "48213",
  lines: [
    { name: "Harina panadera sin polvos 25 kg", total: 151_200 },
    { name: "Azúcar granulada 25 kg", total: 86_000 },
    { name: "Mantequilla sin sal 10 kg", total: 115_600 },
    { name: "Aceite vegetal 5 L", total: 95_500 },
  ],
} as const;

/** Copy of the close. */
export const v3Close = {
  id: "empezar",
  titleLead: "Tus facturas ya están en el SII.",
  titleEnd: "Ponlas a trabajar.",
  talkLead: `¿Varios locales o más de ${count(contactThreshold())} documentos al mes?`,
  talkAction: "Conversemos",
} as const;
