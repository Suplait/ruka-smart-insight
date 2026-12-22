import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, RotateCcw, Download } from "lucide-react";
import {
  CopyResult,
  ResultAnnouncement,
  toolButton,
  toolHeading,
  ToolPrivacy,
  WorkingState,
} from "@/components/resources/ToolActions";
import { ToolSelect } from "@/components/resources/ToolSelect";
import { ToolDecision } from "@/components/resources/ToolDecision";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";
import {
  ResourceLayout,
  resourceLinkClass,
} from "@/components/resources/ResourceLayout";
import { marginMetrics, priceForMargin } from "@/utils/margin";
import { ToolQuestions } from "@/components/resources/ToolQuestions";
import { marginFaqs } from "@/content/toolGuides";

export const marginPath = "/herramientas/margen-markup";
export const marginTitle =
  "Calculadora de margen y markup: no son lo mismo | Ruka";
export const marginDescription =
  "Calcula margen sobre venta y markup sobre costo. Compara ambos porcentajes y estima un precio objetivo con importes netos, sin registro ni envío de datos.";
const number = (value: number) =>
  new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 }).format(value);

export default function MarginTool() {
  const [cost, setCost] = useState("6000");
  const [price, setPrice] = useState("10000");
  const [target, setTarget] = useState("40");
  const [targetTouched, setTargetTouched] = useState(false);
  const [priceBeforeTarget, setPriceBeforeTarget] = useState<string | null>(
    null,
  );
  const [notice, setNotice] = useState("");
  const [exportError, setExportError] = useState("");
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const metrics = marginMetrics(cost, price);
  const targetPrice = priceForMargin(cost, target);
  const summary = metrics.ok
    ? `Margen sobre venta: ${number(metrics.margin)}%\nMarkup sobre costo: ${number(metrics.markup)}%\nCosto neto: ${number(metrics.cost)}\nPrecio neto: ${number(metrics.price)}\nVenta menos costo: ${number(metrics.contribution)}${targetPrice !== null ? `\nPrecio para ${target}% de margen: ${number(targetPrice)}` : ""}\nImportes en la misma moneda y unidad. No es utilidad final. Calculado con Ruka.`
    : "";
  function applyTarget() {
    if (targetPrice === null || targetPrice > 1e12) return;
    setPriceBeforeTarget(price);
    setPrice(String(Math.ceil(targetPrice * 1e6) / 1e6));
    setNotice(
      "Precio objetivo aplicado a la venta. Revisa los nuevos porcentajes arriba.",
    );
  }
  function download() {
    if (!metrics.ok) return;
    setExportError("");
    try {
      const csv =
        "\uFEFFCosto neto;Precio neto;Margen (%);Markup (%);Venta menos costo;Margen objetivo (%);Precio objetivo neto\r\n" +
        [
          metrics.cost,
          metrics.price,
          metrics.margin,
          metrics.markup,
          metrics.contribution,
          targetPrice === null ? "" : Number(target.replace(",", ".")),
          targetPrice ?? "",
        ].join(";") +
        "\r\nImportes sin IVA en la misma moneda y unidad. No es utilidad final.\r\n";
      const url = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "ruka-margen-markup.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice("CSV preparado. Revisa tus descargas.");
    } catch {
      setExportError(
        "No pudimos preparar el CSV. Tus datos siguen aquí; puedes copiar el resumen.",
      );
    }
  }
  const hint = "Ingresa un importe mayor que 0, sin separador de miles.";
  const examples = [
    { label: "40% de margen", cost: "6000", price: "10000" },
    { label: "40% de recargo", cost: "6000", price: "8400" },
    { label: "Venta bajo costo", cost: "6000", price: "5000" },
  ];
  function loadExample(example: (typeof examples)[number]) {
    setCost(example.cost);
    setPrice(example.price);
    setVisited({});
    setNotice("");
    setPriceBeforeTarget(null);
    setExportError("");
  }
  function reset() {
    setCost("6000");
    setPrice("10000");
    setTarget("40");
    setTargetTouched(false);
    setVisited({});
    setPriceBeforeTarget(null);
    setNotice("");
    setExportError("");
  }
  return (
    <ResourceLayout
      compact
      showContact={false}
      path={marginPath}
      faqs={marginFaqs}
      title={marginTitle}
      description={marginDescription}
      heading="Un margen de 40% no es sumar 40%."
      eyebrow="Calculadora de margen y markup"
      lead="La diferencia está en la base: el margen se calcula sobre la venta; el markup, sobre el costo. Cambia el ejemplo y mira ambos."
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <WorkingState
            example={examples.some((e) => e.cost === cost && e.price === price)}
          />
          <ToolPrivacy />
        </div>
        <a href="#target-workspace" className={resourceLinkClass + " text-sm"}>
          Calcular un precio objetivo{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="v3-card v3-card--panel v3-card--flush">
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-v3-line p-5 sm:px-8"
          aria-label="Ejemplos de margen"
        >
          <p className="text-sm font-semibold">Mismo costo, distinta venta</p>
          <ToolSelect
            aria-label="Cargar un ejemplo de margen"
            value={examples.findIndex(
              (example) => example.cost === cost && example.price === price,
            )}
            onChange={(event) =>
              loadExample(examples[Number(event.target.value)])
            }
            className="w-full md:hidden"
          >
            <option value={-1} disabled>
              Tus propios datos
            </option>
            {examples.map((example, index) => (
              <option key={example.label} value={index}>
                {example.label}
              </option>
            ))}
          </ToolSelect>
          <div className="hidden md:block">
            <div className="v3-seg">
              {examples.map((example) => (
                <button
                  type="button"
                  key={example.label}
                  aria-pressed={
                    cost === example.cost && price === example.price
                  }
                  onClick={() => loadExample(example)}
                  className="v3-seg__item"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={reset}
            className={`${resourceLinkClass} text-sm md:ml-auto`}
          >
            <RotateCcw size={16} aria-hidden="true" /> Restablecer ejemplo
          </button>
        </div>
        <div className="grid lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div className="p-5 sm:p-8">
            <fieldset>
              <legend className="v3-h3 mb-3">Los datos de una unidad</legend>
              <p className="mb-7 text-[15px] leading-6 text-v3-soft">
                Costo y venta <strong>sin IVA</strong>, en la misma moneda y
                unidad.
              </p>
              <div className="space-y-6">
                {(
                  [
                    [
                      "margin-cost",
                      "Costo neto por unidad",
                      cost,
                      setCost,
                      metrics.ok === false && metrics.costInvalid,
                    ],
                    [
                      "margin-price",
                      "Precio de venta neto por unidad",
                      price,
                      setPrice,
                      metrics.ok === false && metrics.priceInvalid,
                    ],
                  ] as const
                ).map(([id, label, value, setter, invalid]) => (
                  <div key={id}>
                    <label htmlFor={id} className="v3-label">
                      {label}
                    </label>
                    <input
                      id={id}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={value}
                      onChange={(event) => {
                        setter(event.target.value);
                        setNotice("");
                        setPriceBeforeTarget(null);
                      }}
                      onBlur={() => setVisited((v) => ({ ...v, [id]: true }))}
                      className="v3-input tabular-nums"
                      aria-invalid={!!visited[id] && invalid}
                      aria-describedby={
                        visited[id] && invalid
                          ? `${id}-hint`
                          : "margin-input-help"
                      }
                    />
                    {visited[id] && invalid && (
                      <p
                        id={`${id}-hint`}
                        data-tone="danger"
                        className="v3-hint"
                      >
                        {hint}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <p id="margin-input-help" className="v3-hint !mt-5">
                Escribe sin separadores de miles; puedes usar coma o punto
                decimal. No mezcles un costo por caja con una venta por unidad.
              </p>
              <Link
                to="/herramientas/costo-unitario"
                className={`${resourceLinkClass} mt-4 text-sm`}
              >
                Primero calcular mi costo unitario{" "}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </fieldset>
          </div>
          <section
            aria-label="Resultado del margen y markup"
            className="border-t border-v3-line bg-v3-sunk p-5 sm:p-8 lg:border-l lg:border-t-0"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <p className="v3-h3">Tu precio, explicado</p>
              <span className="text-[13px] font-medium text-v3-muted">
                RESULTADO
              </span>
            </div>
            <div>
              {metrics.ok ? (
                <>
                  <p className="text-[15px] font-medium text-v3-accent">
                    Mismo importe. Dos porcentajes distintos.
                  </p>
                  <dl className="mt-6 grid gap-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-sm text-v3-soft">
                        Margen sobre venta
                      </dt>
                      <dd className="v3-figure mt-3 break-all">
                        {number(metrics.margin)}
                        <span className="text-[.55em]">%</span>
                      </dd>
                      <dd className="mt-3 text-sm leading-6 text-v3-soft">
                        {metrics.margin < 0
                          ? `Por cada 100 vendidos, pierdes ${number(Math.abs(metrics.margin))} frente al costo ingresado.`
                          : `De cada 100 vendidos, ${number(metrics.margin)} quedan después del costo ingresado.`}
                      </dd>
                    </div>
                    <div className="border-t border-v3-line pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                      <dt className="text-sm text-v3-soft">
                        Markup sobre costo
                      </dt>
                      <dd className="v3-figure mt-3 break-all">
                        {number(metrics.markup)}
                        <span className="text-[.55em]">%</span>
                      </dd>
                      <dd className="mt-3 text-sm leading-6 text-v3-soft">
                        El precio está {number(Math.abs(metrics.markup))}%{" "}
                        {metrics.markup < 0 ? "por debajo" : "por encima"} del
                        costo.
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-7 border-t border-v3-line pt-5">
                    <p className="text-sm text-v3-soft">
                      Venta menos costo por unidad
                    </p>
                    <p className="mt-2 break-all text-2xl font-semibold tabular-nums tracking-[-0.02em]">
                      {number(metrics.contribution)}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-v3-soft">
                      {metrics.contribution < 0
                        ? "Estás vendiendo por debajo del costo ingresado. "
                        : ""}
                      No es utilidad neta: faltan los gastos e impuestos que no
                      hayas incluido.
                    </p>
                  </div>
                </>
              ) : (
                <p className="v3-body rounded-v3-md border border-dashed border-v3-line-strong p-5">
                  Ingresa un costo y un precio válidos. No mostramos un
                  porcentaje con una base cero o incompleta.
                </p>
              )}
            </div>
            {metrics.ok && metrics.margin >= 0 && (
              <figure className="mt-6 border-t border-v3-line pt-5">
                <figcaption className="mb-3 text-sm font-medium">
                  Así se reparte tu precio de venta
                </figcaption>
                <div
                  aria-hidden="true"
                  className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-v3-wash"
                >
                  <div
                    className="h-full bg-v3-control"
                    style={{ width: `${100 - metrics.margin}%` }}
                  />
                  <div
                    className="h-full bg-v3-brand"
                    style={{ width: `${metrics.margin}%` }}
                  />
                </div>
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-[13px] tabular-nums text-v3-soft">
                  <span>Costo · {number(100 - metrics.margin)}%</span>
                  <span className="font-semibold text-v3-accent">
                    Margen · {number(metrics.margin)}%
                  </span>
                </div>
              </figure>
            )}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <ResultAnnouncement
                text={summary || "Completa los datos para calcular."}
              />
              <CopyResult text={summary} disabled={!metrics.ok} />
              <button
                type="button"
                disabled={!metrics.ok}
                onClick={download}
                className={toolButton}
              >
                <Download size={16} aria-hidden="true" /> Descargar CSV
              </button>
            </div>
            {exportError && (
              <p role="alert" className="mt-3 text-sm text-v3-danger">
                {exportError}
              </p>
            )}
            <p
              role="status"
              className="mt-3 text-[13px] leading-5 text-v3-ok empty:mt-0"
            >
              {notice}
            </p>
          </section>
        </div>
      </div>
      <section
        id="target-workspace"
        className="v3-card mt-6 max-md:!p-5 grid scroll-mt-28 gap-x-12 gap-y-8 md:grid-cols-2"
      >
        <div>
          <p className="text-sm font-semibold text-v3-accent">
            De un porcentaje a un precio
          </p>
          <h2 className={`${toolHeading} mt-3`}>
            ¿Qué precio necesito para mi margen?
          </h2>
          <p className="v3-body mt-4 max-w-lg">
            Usamos el mismo costo anterior. Este es un cálculo orientativo, no
            una recomendación de precio: revisa demanda, merma, comisiones y
            otros gastos.
          </p>
          {metrics.ok && (
            <p className="mt-6 border-t border-v3-line pt-4 text-sm tabular-nums text-v3-soft">
              Costo neto que estamos usando:{" "}
              <strong className="text-v3-fg">{number(metrics.cost)}</strong>
            </p>
          )}
        </div>
        <div>
          <label htmlFor="target-margin" className="v3-label">
            Margen objetivo sobre venta (%)
          </label>
          <input
            id="target-margin"
            onBlur={() => setTargetTouched(true)}
            aria-invalid={targetTouched && targetPrice === null}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            type="text"
            inputMode="decimal"
            className="v3-input tabular-nums"
            aria-describedby="target-margin-hint"
          />
          <div
            className="v3-seg v3-seg--block mt-3"
            aria-label="Márgenes de referencia"
          >
            {[20, 30, 40, 50].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setTarget(String(value))}
                aria-pressed={target === String(value)}
                className="v3-seg__item !px-2 tabular-nums"
              >
                {value}%
              </button>
            ))}
          </div>
          <p id="target-margin-hint" className="v3-hint">
            Desde 0 y menor que 100. Un margen de 100% no tiene precio finito
            con costo positivo.
          </p>
          <div className="mt-6 rounded-v3-md bg-v3-sunk p-5">
            <p
              role="status"
              className="break-words text-xl font-semibold tabular-nums tracking-[-0.014em]"
            >
              {targetPrice === null
                ? "Revisa el costo y el margen objetivo."
                : `Precio neto orientativo: ${number(targetPrice)}`}
            </p>
            {targetPrice !== null && (
              <div className="mt-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={applyTarget}
                    disabled={targetPrice > 1e12}
                    className={toolButton}
                  >
                    Aplicar a mi precio de venta
                  </button>
                  {priceBeforeTarget !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setPrice(priceBeforeTarget);
                        setPriceBeforeTarget(null);
                        setNotice("Precio anterior recuperado.");
                      }}
                      className={toolButton}
                    >
                      Deshacer
                    </button>
                  )}
                </div>
                {targetPrice > 1e12 && (
                  <p data-tone="danger" className="v3-hint">
                    Este precio supera el límite de la calculadora.
                  </p>
                )}
                {metrics.ok && (
                  <p className="mt-3 text-sm leading-6 text-v3-soft">
                    Frente a tu venta actual:{" "}
                    <strong>
                      {targetPrice - metrics.price >= 0 ? "+" : ""}
                      {number(targetPrice - metrics.price)}
                    </strong>{" "}
                    por unidad.
                  </p>
                )}
              </div>
            )}
          </div>
          {targetPrice !== null && (
            <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-v3-soft">
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="mt-1 shrink-0"
              />
              Precio = costo ÷ (1 − margen objetivo / 100). Los botones son
              referencias para explorar, no márgenes recomendados.
            </p>
          )}
        </div>
      </section>
      <ToolDecision kind="margin" />
      <ResourceNextStep path={marginPath} />
      <section className="v3-block grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div>
          <h2 className={toolHeading}>Las fórmulas, a la vista.</h2>
          <dl className="mt-6 divide-y divide-v3-line border-y border-v3-line">
            <div className="py-4">
              <dt className="font-semibold">Margen (%)</dt>
              <dd className="mt-1 text-v3-soft">
                (Precio − costo) ÷ precio × 100
              </dd>
            </div>
            <div className="py-4">
              <dt className="font-semibold">Markup (%)</dt>
              <dd className="mt-1 text-v3-soft">
                (Precio − costo) ÷ costo × 100
              </dd>
            </div>
            <div className="py-4">
              <dt className="font-semibold">Precio con margen objetivo</dt>
              <dd className="mt-1 text-v3-soft">Costo ÷ (1 − margen ÷ 100)</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2 className={toolHeading}>Un ejemplo que evita confusiones.</h2>
          <p className="v3-body mt-6">
            Con costo 6.000 y venta 10.000, quedan 4.000: margen 40% y markup
            66,67%. Si solo sumas 40% al costo, vendes a 8.400 y el margen baja
            a 28,57%.
          </p>
          <p className="v3-body mt-4">
            Para un plato, incluye cantidades y rendimientos consistentes. Esta
            calculadora no construye una receta ni convierte peso en volumen.
            Los resultados se redondean solo al mostrarlos.
          </p>
          <Link
            to="/productos/panel-control"
            className={`${resourceLinkClass} mt-5`}
          >
            Mantener costos y márgenes en Ruka{" "}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <ToolQuestions
        faqs={marginFaqs}
        title="Dos porcentajes. Ninguna confusión."
      />
    </ResourceLayout>
  );
}
