import { count } from "@/components/v3/ui/v3Format";
import { contactThreshold } from "@/content/v3/portal";

/** Copy of the close. */
export const v3Close = {
  id: "empezar",
  titleLead: "Tus facturas ya están en el SII.",
  titleEnd: "Ponlas a trabajar.",
  talkLead: `¿Varios locales o más de ${count(contactThreshold())} documentos al mes?`,
  talkAction: "Conversemos",
} as const;
