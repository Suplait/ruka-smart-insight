import { TrendingUp, Zap } from "lucide-react";
import { V3Callout } from "@/components/v3/ds/V3Surface";

const points = [
  { icon: Zap, title: "Procesamiento automático", text: "Análisis inteligente de todas tus facturas" },
  { icon: TrendingUp, title: "Insights en tiempo real", text: "Métricas y alertas personalizadas" },
];

const InvoiceVolumeInfo = () => {
  return (
    <div className="mx-auto max-w-md">
      <h2 className="v3-h2">Optimización basada en tu volumen</h2>
      <p className="v3-body mt-4">
        Configuramos tu plataforma según el volumen de facturas que manejas para darte la mejor experiencia posible.
      </p>

      <ul className="mt-8 divide-y divide-v3-line border-y border-v3-line">
        {points.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-4 py-5">
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-v3-accent" aria-hidden="true" />
            <div>
              <h3 className="font-semibold text-v3-fg">{title}</h3>
              <p className="text-v3-soft">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <V3Callout title="¿No estás seguro del número exacto?" className="mt-8">
        No te preocupes, puedes poner un aproximado. Siempre podremos ajustar la configuración más adelante.
      </V3Callout>
    </div>
  );
};

export default InvoiceVolumeInfo;
