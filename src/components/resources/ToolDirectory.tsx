import { useState } from "react";
import {
  ArrowRight,
  Calculator,
  ArrowLeftRight,
  Percent,
  Files,
  ShieldCheck,
} from "lucide-react";
import { V3CardLink } from "@/components/v3/ds/V3Surface";
import { cn } from "@/lib/utils";
import { toolHeading } from "./ToolActions";

const tools = [
  {
    slug: "costo-unitario",
    icon: Calculator,
    task: "Entender una compra",
    title: "Costo por kilo, litro o unidad",
    question: "De la caja al costo real.",
    text: "Lleva cualquier formato a una unidad que sí puedas comparar.",
    action: "Calcular costo",
    needs: "Total + envases + contenido",
    output: "Costo neto por kg, litro o unidad",
    result: "$3.000",
    suffix: "/ kg",
    context: "6 bolsas de 1 kg por $18.000 netos",
    tip: "Parte aquí si conoces el precio de la caja, pero no el costo de lo que contiene.",
  },
  {
    slug: "variacion-costos",
    icon: ArrowLeftRight,
    task: "Comparar dos compras",
    title: "Variación de costos",
    question: "El formato cambia. ¿El costo también?",
    text: "Compara por unidad, no por el precio de envases de distinto tamaño.",
    action: "Comparar compras",
    needs: "Los datos de ambas compras",
    output: "Variación % e impacto en la compra",
    result: "+6,67%",
    suffix: "por kg",
    context: "De $3.000 a $3.200 por kilo",
    tip: "Úsala si cambió el precio, el tamaño del envase o el descuento de un mismo insumo.",
  },
  {
    slug: "margen-markup",
    icon: Percent,
    task: "Revisar mi precio de venta",
    title: "Margen y markup",
    question: "Lo que vendes. Lo que te queda.",
    text: "Distingue margen de recargo y calcula un precio para tu margen objetivo.",
    action: "Calcular margen",
    needs: "Costo y precio neto por unidad",
    output: "Margen, markup y precio objetivo",
    result: "40%",
    suffix: "de margen",
    context: "Costo $6.000 · Venta $10.000",
    tip: "Úsala antes de sumar un porcentaje al costo: 40% de recargo no deja 40% de margen.",
  },
  {
    slug: "conciliar-factura-orden-recepcion",
    icon: Files,
    task: "Encontrar diferencias",
    title: "Factura, orden y recepción",
    question: "Tres documentos. Una revisión clara.",
    text: "Cruza cantidades y precios. Separa las diferencias y llévalas a tu revisión.",
    action: "Abrir conciliador",
    needs: "3 CSV con una referencia común",
    output: "Diferencias y respaldo descargable",
    result: "2 de 3",
    suffix: "por revisar",
    context: "Caso de ejemplo con tres productos",
    tip: "Úsala cuando tengas una orden, una factura y una recepción de la misma compra.",
  },
];

export function ToolDirectory({ paths }: { paths: string[] }) {
  const [task, setTask] = useState<string | null>(null);
  const visible = tools.filter((tool) =>
    paths.includes(`/herramientas/${tool.slug}`),
  );
  const selected = visible.find((tool) => tool.slug === task);
  if (!visible.length) return null;
  return (
    <section
      id="calcular"
      className="scroll-mt-28"
      aria-labelledby="tools-directory-title"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h2 id="tools-directory-title" className={toolHeading}>
            Una pregunta. Una herramienta.
          </h2>
          <p className="v3-body mt-2">
            Sin cuenta, sin esperar una llamada. Abre una y empieza.
          </p>
        </div>
        <p className="flex items-center gap-2 text-[13px] text-v3-muted">
          <ShieldCheck size={17} aria-hidden="true" />
          Gratis · Datos procesados en tu navegador
        </p>
      </div>
      {visible.length > 1 && (
        <div className="mb-6">
          <p className="v3-label">¿Qué necesitas resolver hoy?</p>
          <div
            className={cn(
              "v3-seg",
              visible.length === tools.length && "v3-seg--tools",
            )}
            aria-label="Elegir una tarea"
          >
            {visible.map((tool) => (
              <button
                type="button"
                key={tool.slug}
                aria-pressed={task === tool.slug}
                onClick={() => setTask(task === tool.slug ? null : tool.slug)}
                className="v3-seg__item"
              >
                {tool.task}
              </button>
            ))}
          </div>
          <p
            role="status"
            className="mt-3 min-h-6 text-sm leading-6 text-v3-soft"
          >
            {selected
              ? `${selected.title}: ${selected.tip}`
              : "Todas incluyen ejemplos editables. No necesitas tener tus datos listos para probar."}
          </p>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {visible.map((tool, index) => (
          <V3CardLink
            key={tool.slug}
            to={`/herramientas/${tool.slug}`}
            className={cn(
              "v3-card--panel v3-card--flush !flex flex-col",
              selected?.slug === tool.slug && "!border-v3-accent",
            )}
          >
            <div className="flex flex-1 flex-col p-5 sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-4">
                <span className="grid size-11 place-items-center rounded-v3-md bg-v3-wash text-v3-accent">
                  <tool.icon size={22} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="text-[13px] font-medium tabular-nums text-v3-muted">
                  0{index + 1} /{" "}
                  {tool.slug.includes("conciliar")
                    ? "ARCHIVOS CSV"
                    : "CALCULADORA"}
                </span>
              </div>
              <h3 className="v3-h3">{tool.title}</h3>
              <p className="mt-2 font-medium text-v3-accent">{tool.question}</p>
              <p className="mt-3 max-w-lg text-[15px] leading-6 text-v3-soft">
                {tool.text}
              </p>
              <dl className="mb-4 mt-6 grid gap-4 border-t border-v3-line pt-5 sm:grid-cols-2">
                <div>
                  <dt className="text-[13px] text-v3-muted">Qué necesitas</dt>
                  <dd className="mt-1 text-sm font-medium">{tool.needs}</dd>
                </div>
                <div>
                  <dt className="text-[13px] text-v3-muted">Qué te llevas</dt>
                  <dd className="mt-1 text-sm font-medium">{tool.output}</dd>
                </div>
              </dl>
              <div className="mt-auto flex items-center justify-between gap-3">
                <span className="inline-flex min-h-11 items-center gap-2 font-semibold text-v3-accent">
                  {tool.action}
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
                <span className="text-[13px] text-v3-muted">Sin registro</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-v3-line bg-v3-sunk px-5 py-5 sm:px-8">
              <div className="text-[13px] leading-5">
                <p className="text-v3-muted">Ejemplo, no datos de un cliente</p>
                <p className="mt-0.5 text-v3-soft">{tool.context}</p>
              </div>
              <p className="text-3xl font-semibold tabular-nums tracking-[-0.03em]">
                {tool.result}{" "}
                <span className="text-sm font-normal tracking-normal text-v3-soft">
                  {tool.suffix}
                </span>
              </p>
            </div>
          </V3CardLink>
        ))}
      </div>
    </section>
  );
}
