import { FileText } from "lucide-react";

const nodes = [
  { name: "SII", detail: "Compra y venta", image: "/logosii.png", alt: "SII Logo" },
  { name: "Ruka", detail: "Inteligencia", image: "/0webclip.jpg", alt: "Ruka.ai Logo" },
  { name: "Facturador", detail: "XMLs" },
];

const figures = [
  { value: "100%", label: "Automatizado" },
  { value: "24/7", label: "Monitoreo" },
  { value: "98%", label: "Precisión" },
];

export default function SimpleConnection() {
  return (
    <section className="mx-auto max-w-md">
      <h2 className="v3-h3">Conexión Simple y Rápida</h2>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {nodes.map((node) => (
          <div key={node.name} className="rounded-v3-md border border-v3-line-strong bg-v3-raise p-4 text-center">
            {node.image ? (
              <span className="v3-tile h-12 w-12 !p-1.5">
                <img src={node.image} alt={node.alt} className="h-full w-full object-contain" />
              </span>
            ) : (
              <span className="inline-grid h-12 w-12 place-items-center rounded-v3-sm bg-v3-wash text-v3-accent">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <h3 className="mt-3 text-sm font-semibold text-v3-fg">{node.name}</h3>
            <p className="text-[13px] text-v3-soft">{node.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        {figures.map((figure) => (
          <div key={figure.label}>
            <p className="v3-h3">{figure.value}</p>
            <p className="text-[13px] text-v3-soft">{figure.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
