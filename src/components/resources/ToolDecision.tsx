import { Check } from "lucide-react";
import { V3TextLink } from "@/components/v3/ds/V3Actions";

const decisions = {
  cost: {
    title: "Ya tienes una base para comparar.",
    checks: [
      "Mismo insumo y calidad",
      "Misma unidad y moneda",
      "Flete y merma revisados aparte",
    ],
    text: "El precio de la caja no cuenta toda la historia. Usa el costo por unidad para contrastar otra compra o definir tu precio de venta.",
    path: "/herramientas/variacion-costos",
    action: "Comparar con otra compra",
  },
  variation: {
    title: "Antes de decidir por precio.",
    checks: [
      "Calidad y rendimiento equivalentes",
      "Condiciones de entrega comparables",
      "Espacio y merma del nuevo formato",
    ],
    text: "Una diferencia de costo es una señal para revisar la compra, no una recomendación automática de cambiar de proveedor.",
    path: "/herramientas/margen-markup",
    action: "Revisar el efecto en mi margen",
  },
  margin: {
    title: "Un margen no es toda la rentabilidad.",
    checks: [
      "Costo y venta sin IVA",
      "Misma moneda y unidad",
      "Gastos, merma y comisiones aparte",
    ],
    text: "Revisa lo que todavía no está dentro del costo antes de usar este porcentaje para fijar precios.",
    path: "/herramientas/costo-unitario",
    action: "Revisar mi costo por unidad",
  },
} as const;

export function ToolDecision({ kind }: { kind: keyof typeof decisions }) {
  const item = decisions[kind];
  return (
    <section
      aria-label="Cómo usar este resultado"
      className="v3-card mt-6 max-md:!p-5 grid gap-x-12 gap-y-6 md:grid-cols-[1.2fr_1fr] md:items-center"
    >
      <div>
        <h2 className="v3-h3">{item.title}</h2>
        <p className="v3-body mt-3 max-w-xl">{item.text}</p>
        <V3TextLink to={item.path} className="mt-3">
          {item.action}
        </V3TextLink>
      </div>
      <ul className="divide-y divide-v3-line border-y border-v3-line md:border-y-0">
        {item.checks.map((check) => (
          <li
            key={check}
            className="flex items-center gap-3 py-3 text-[15px] leading-6 text-v3-soft"
          >
            <Check
              size={17}
              className="shrink-0 text-v3-accent"
              aria-hidden="true"
            />
            {check}
          </li>
        ))}
      </ul>
    </section>
  );
}
