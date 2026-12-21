import { clp } from "@/components/v3/ui/v3Format";
import { startingPlan } from "@/content/v3/portal";

/**
 * Copy of the prices section. Names, prices, caps and the words of the plan surfaces come from `portal.ts`;
 * here lives only what belongs to the landing: the headline, the question of the selector and the published
 * sentence of Ruka One (src/content/v3/seoContract.json; scripts/validate-seo.mjs requires it on the home).
 */
export const v3Plans = {
  id: "precios",
  eyebrow: { label: "Planes y precios" },
  title: `Planes desde ${clp(startingPlan().netPrice ?? 0)} + IVA al mes, según tus documentos de compra.`,
  columns: { plan: "Plan", cap: "Documentos de compra al mes", price: "Precio neto" },
  custom: {
    name: "A medida",
    one: "Con Ruka One partimos desde un proceso propio de tu empresa y trabajamos contigo para llevarlo a operar sobre tus sistemas y reglas.",
    link: { label: "Ver Ruka One", to: "/one" },
  },
  picker: {
    label: "¿Cuántas facturas de compra recibes al mes?",
    /** Range of the control. Above the largest cap it reads «Más de 1.200». */
    min: 20,
    max: 1400,
    step: 20,
    initial: 320,
  },
} as const;
