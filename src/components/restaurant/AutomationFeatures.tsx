import { Check } from "lucide-react";
import { V3Card } from "@/components/v3/ds/V3Surface";

const features = [
  "Digitaliza tus facturas automáticamente",
  "Agrupa y crea un maestro de insumos",
  "Monitorea precios en tiempo real",
  "Alerta ante alzas de precios",
  "Se integra con tu facturador",
];

export default function AutomationFeatures() {
  return (
    <div className="grid gap-6">
      <img src="/robotshero2.png" alt="Ruka Robot" className="mx-auto h-32 object-contain" />

      <V3Card>
        <h2 className="v3-h3">Ruka lo hace todo automático</h2>
        <ul className="mt-6 grid gap-3">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-3 text-v3-soft">
              <Check className="mt-1 h-4 w-4 shrink-0 text-v3-accent" strokeWidth={2.5} aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
      </V3Card>
    </div>
  );
}
