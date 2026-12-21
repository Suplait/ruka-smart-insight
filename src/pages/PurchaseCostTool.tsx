import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeftRight,
  ChevronDown,
  Download,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  CopyResult,
  ResultAnnouncement,
  toolButton,
  toolHeading,
  WorkingState,
} from "@/components/resources/ToolActions";
import { ToolSelect } from "@/components/resources/ToolSelect";
import { V3Disclosure, V3Prose } from "@/components/v3/ds/V3Reading";
import { ToolDecision } from "@/components/resources/ToolDecision";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";
import {
  ResourceLayout,
  resourceLinkClass,
} from "@/components/resources/ResourceLayout";
import { ToolQuestions } from "@/components/resources/ToolQuestions";
import { costFaqs, variationFaqs } from "@/content/toolGuides";
import {
  calculatePurchaseCost,
  comparePurchaseCosts,
  costUnits,
  examplePurchase,
  purchaseCostCsv,
  type CostField,
  type CostUnit,
  type PurchaseCostInput,
} from "@/utils/purchaseCost";

const number = (value: number, digits = 2) =>
  new Intl.NumberFormat("es-CL", { maximumFractionDigits: digits }).format(
    value,
  );
const money = (value: number, currency: string) =>
  `${currency} ${value < 0 ? "−" : ""}$${number(Math.abs(value), Math.abs(value) > 0 && Math.abs(value) < 0.01 ? 6 : 2)}`;
const scenarios = [
  {
    label: "Bolsas y sacos",
    before: { ...examplePurchase },
    after: { ...examplePurchase, price: "80000", packs: "1", content: "25" },
    explanation:
      "Seis bolsas de 1 kg frente a un saco de 25 kg. Un envase mayor no siempre cuesta menos por kilo.",
  },
  {
    label: "Botellas y bidones",
    before: {
      ...examplePurchase,
      price: "12000",
      packs: "6",
      content: "500",
      unit: "ml" as const,
    },
    after: {
      ...examplePurchase,
      price: "18000",
      packs: "1",
      content: "5",
      unit: "l" as const,
    },
    explanation:
      "Seis botellas de 500 ml son 3 litros. Compara ese costo por litro con un bidón de 5 litros.",
  },
  {
    label: "Precio con IVA",
    before: { ...examplePurchase, price: "21420", taxIncluded: true },
    after: { ...examplePurchase, price: "19000" },
    explanation:
      "$21.420 con IVA de 19% equivalen a $18.000 netos. Separa el impuesto antes de comparar.",
  },
];

function PurchaseFields({
  id,
  title,
  value,
  onChange,
  resetVersion,
  badge,
}: {
  id: string;
  title: string;
  value: PurchaseCostInput;
  onChange: (value: PurchaseCostInput) => void;
  resetVersion: number;
  /** Letter that tells two purchases apart. */
  badge?: string;
}) {
  const [visited, setVisited] = useState<Partial<Record<CostField, boolean>>>(
    {},
  );
  const result = calculatePurchaseCost(value);
  useEffect(() => setVisited({}), [resetVersion]);
  function field(key: CostField, label: string, hint?: string) {
    const error =
      visited[key] && result.ok === false ? result.errors[key] : undefined;
    return (
      <div className="min-w-0">
        <label htmlFor={id + "-" + key} className="v3-label">
          {label}
        </label>
        <input
          id={id + "-" + key}
          inputMode="decimal"
          type="text"
          autoComplete="off"
          maxLength={24}
          value={value[key]}
          onChange={(e) => onChange({ ...value, [key]: e.target.value })}
          onBlur={() => setVisited((v) => ({ ...v, [key]: true }))}
          className="v3-input !px-3 tabular-nums"
          aria-invalid={!!error}
          aria-describedby={
            error || hint ? id + "-" + key + "-hint" : undefined
          }
        />
        {(error || hint) && (
          <p
            id={id + "-" + key + "-hint"}
            data-tone={error ? "danger" : undefined}
            className="v3-hint"
          >
            {error || hint}
          </p>
        )}
      </div>
    );
  }
  const unitLabels: Record<CostUnit, string> = {
    kg: "kg · Kilos",
    g: "g · Gramos",
    l: "l · Litros",
    ml: "ml · Mililitros",
    un: "un · Unidades",
  };
  return (
    <fieldset className="min-w-0">
      <legend className="v3-h3 mb-6 flex items-center gap-3">
        {badge && (
          <span
            aria-hidden="true"
            className={
              "flex size-8 items-center justify-center rounded-v3-sm text-sm " +
              (id === "current"
                ? "bg-v3-brand text-white"
                : "bg-v3-wash text-v3-accent")
            }
          >
            {badge}
          </span>
        )}
        {title}
      </legend>
      <div className="space-y-6">
        <div>
          <div className="grid grid-cols-[minmax(0,1fr)_104px] items-start gap-2">
            {field("price", "Total de la compra")}
            <div>
              <label htmlFor={id + "-currency"} className="v3-label">
                Moneda
              </label>
              <ToolSelect
                id={id + "-currency"}
                value={value.currency}
                onChange={(e) =>
                  onChange({
                    ...value,
                    currency: e.target.value as PurchaseCostInput["currency"],
                  })
                }
              >
                <option value="CLP">CLP</option>
                <option value="USD">USD</option>
              </ToolSelect>
            </div>
          </div>
          <p className="v3-hint">
            Solo este insumo, sumando todos sus envases. Antes del descuento.
          </p>
        </div>
        <div className="border-t border-v3-line pt-6">
          <p className="mb-4 text-[15px] font-semibold text-v3-accent">
            El formato que compraste
          </p>
          <div className="grid grid-cols-2 items-end gap-3">
            {field("packs", "Cantidad de envases")}
            {field("content", "Contenido por envase")}
          </div>
          <label htmlFor={id + "-unit"} className="v3-label mt-5">
            Unidad del contenido
          </label>
          <ToolSelect
            id={id + "-unit"}
            value={value.unit}
            onChange={(e) =>
              onChange({ ...value, unit: e.target.value as CostUnit })
            }
          >
            {Object.keys(costUnits).map((key) => (
              <option key={key} value={key}>
                {unitLabels[key as CostUnit]}
              </option>
            ))}
          </ToolSelect>
          <p className="v3-hint">
            6 bolsas de 500 g: envases 6, contenido 500, unidad gramos.
          </p>
        </div>
        <div className="rounded-v3-md bg-v3-sunk px-4 py-3.5">
          <p className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-v3-soft">Cantidad total</span>
            <strong className="tabular-nums">
              {result.ok
                ? number(result.value.quantity, 6) + " " + result.value.unit
                : "Sin calcular"}
            </strong>
          </p>
          {result.ok && (
            <p className="mt-1 text-[13px] leading-5 tabular-nums text-v3-muted">
              {value.packs} envases × {value.content} {value.unit}
              {value.unit === "g" || value.unit === "ml"
                ? " ÷ 1.000"
                : ""} = {number(result.value.quantity, 6)} {result.value.unit}
            </p>
          )}
        </div>
        <V3Disclosure summary="Descuento e IVA" className="border-b">
          <div className="space-y-4">
            {field(
              "discount",
              "Descuento (%)",
              "Usa 0 si ya descontaste el total.",
            )}
            <label
              htmlFor={id + "-tax"}
              className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
            >
              <input
                id={id + "-tax"}
                type="checkbox"
                className="size-5 shrink-0 accent-v3-brand [color-scheme:dark]"
                checked={value.taxIncluded}
                onChange={(e) =>
                  onChange({ ...value, taxIncluded: e.target.checked })
                }
              />
              El precio ingresado incluye IVA
            </label>
            {value.taxIncluded &&
              field(
                "taxRate",
                "IVA incluido (%)",
                "Separamos el impuesto con esta tasa.",
              )}
          </div>
        </V3Disclosure>
        <p className="text-[13px] leading-5 text-v3-muted">
          {value.taxIncluded
            ? "IVA incluido: " + value.taxRate + "%."
            : "Precio ingresado sin IVA."}{" "}
          {value.discount !== "0"
            ? "Descuento: " + value.discount + "%."
            : "Sin descuento adicional."}
        </p>
        {result.ok === false &&
          (result.errors.discount || result.errors.taxRate) && (
            <p role="alert" className="text-sm leading-6 text-v3-danger">
              Abre «Descuento e IVA»:{" "}
              {result.errors.discount || result.errors.taxRate}
            </p>
          )}
      </div>
    </fieldset>
  );
}
export default function PurchaseCostTool({
  comparison = false,
}: {
  comparison?: boolean;
}) {
  const [previous, setPrevious] = useState<PurchaseCostInput>({
    ...examplePurchase,
  });
  const [current, setCurrent] = useState<PurchaseCostInput>({
    ...examplePurchase,
    price: "80000",
    packs: "1",
    content: "25",
  });
  const [resetVersion, setResetVersion] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scenario, setScenario] = useState<number | null>(0);
  const [downloadError, setDownloadError] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const [undo, setUndo] = useState<{
    previous: PurchaseCostInput;
    current: PurchaseCostInput;
  } | null>(null);
  const [mobilePurchase, setMobilePurchase] = useState<"previous" | "current">(
    "previous",
  );
  const a = calculatePurchaseCost(previous);
  const b = calculatePurchaseCost(current);
  const delta = a.ok && b.ok ? comparePurchaseCosts(a.value, b.value) : null;
  const heading = comparison
    ? "¿Subió el precio o cambió el formato?"
    : "Cajas distintas. Un costo comparable.";
  const description = comparison
    ? "Compara dos compras por kilo, litro o unidad. Separa el efecto del formato, el descuento y el IVA antes de sacar conclusiones."
    : "Calcula cuánto pagas por kilo, litro o unidad, aunque compres por caja o bolsa. Ajusta el ejemplo con los datos de tu compra.";
  const path = comparison
    ? "/herramientas/variacion-costos"
    : "/herramientas/costo-unitario";
  const faqs = comparison ? variationFaqs : costFaqs;
  const summary =
    a.ok && (!comparison || (b.ok && delta?.ok))
      ? comparison && b.ok && delta?.ok
        ? `Comparación de costos\nAnterior: ${money(a.value.unitCost, a.value.currency)} / ${a.value.unit}\nActual: ${money(b.value.unitCost, b.value.currency)} / ${b.value.unit}\nVariación: ${number(delta.percent)}%\nImpacto en ${number(b.value.quantity, 6)} ${b.value.unit}: ${money(delta.difference * b.value.quantity, b.value.currency)}\nImportes netos. Sin flete ni merma. Calculado con Ruka.`
        : `Costo unitario: ${money(a.value.unitCost, a.value.currency)} / ${a.value.unit}\nTotal neto: ${money(a.value.netTotal, a.value.currency)}\nCantidad: ${number(a.value.quantity, 6)} ${a.value.unit}\nSin flete ni merma. Calculado con Ruka.`
      : "";
  function changePurchase(
    which: "previous" | "current",
    value: PurchaseCostInput,
  ) {
    (which === "previous" ? setPrevious : setCurrent)(value);
    setScenario(null);
    setDownloaded(false);
    setDownloadError("");
  }
  function clear() {
    setResetVersion((v) => v + 1);
    setMobilePurchase("previous");
    setSettingsOpen(false);
    setUndo({ previous, current });
    setPrevious({ ...examplePurchase, price: "", packs: "", content: "" });
    setCurrent({ ...examplePurchase, price: "", packs: "", content: "" });
    setScenario(null);
    setDownloaded(false);
    setDownloadError("");
  }
  function restore() {
    if (undo) {
      setPrevious(undo.previous);
      setCurrent(undo.current);
      setUndo(null);
      setScenario(null);
      setDownloaded(false);
    }
  }
  function swap() {
    setPrevious(current);
    setCurrent(previous);
    setScenario(null);
    setDownloaded(false);
    setDownloadError("");
  }
  function chooseScenario(index: number) {
    setPrevious({ ...scenarios[index].before });
    setCurrent({ ...scenarios[index].after });
    setResetVersion((v) => v + 1);
    setScenario(index);
    setDownloadError("");
    setDownloaded(false);
    setUndo(null);
    setMobilePurchase("previous");
  }
  function reset() {
    chooseScenario(0);
  }
  function download() {
    if (!a.ok || (comparison && (!b.ok || !delta?.ok))) return;
    setDownloadError("");
    try {
      const content = purchaseCostCsv(
        comparison && b.ok ? [a.value, b.value] : [a.value],
      );
      const url = URL.createObjectURL(
        new Blob([content], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = comparison
        ? "ruka-comparacion-costos.csv"
        : "ruka-costo-unitario.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDownloaded(true);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDownloadError(
        "No pudimos preparar la descarga. Tus datos siguen aquí; vuelve a intentarlo en este navegador.",
      );
    }
  }
  return (
    <ResourceLayout
      compact
      showContact={false}
      path={path}
      faqs={faqs}
      title={
        comparison
          ? "Calculadora de variación de costos de compra | Ruka"
          : "Calculadora de costo unitario por kilo, litro o unidad | Ruka"
      }
      heading={heading}
      description={description}
      eyebrow={
        comparison ? "Comparador de costos" : "Calculadora de costo unitario"
      }
    >
      <div className="mb-4 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <WorkingState example={scenario !== null} />
          <button
            type="button"
            aria-expanded={settingsOpen}
            aria-controls="purchase-options"
            onClick={() => setSettingsOpen(!settingsOpen)}
            className={toolButton}
          >
            Opciones{" "}
            <ChevronDown
              size={15}
              aria-hidden="true"
              className={settingsOpen ? "rotate-180" : undefined}
            />
          </button>
        </div>
        <p className="v3-hint">
          Cálculo local · Sin registro. Cambia los datos del ejemplo.
        </p>
        {!comparison && (
          <a
            href="#resultado"
            className={resourceLinkClass + " mt-1 tabular-nums"}
          >
            {a.ok
              ? money(a.value.unitCost, a.value.currency) + " / " + a.value.unit
              : "Ver resultado"}{" "}
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        )}
      </div>
      <div
        id="purchase-options"
        className={settingsOpen ? "" : "hidden md:block"}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="hidden md:block">
              <WorkingState example={scenario !== null} />
            </span>
            <p className="flex items-center gap-2 text-[13px] text-v3-muted">
              <ShieldCheck size={16} aria-hidden="true" /> Cálculo local · Sin
              registro
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="lg:hidden">
              <a
                href="#resultado"
                className={resourceLinkClass + " px-2 text-sm"}
              >
                Ver resultado ↓
              </a>
            </span>
            <button type="button" onClick={reset} className={toolButton}>
              <RotateCcw size={15} aria-hidden="true" /> Restablecer ejemplo
            </button>
            <button type="button" onClick={clear} className={toolButton}>
              Usar mis datos
            </button>
            {undo && (
              <button type="button" onClick={restore} className={toolButton}>
                Recuperar datos anteriores
              </button>
            )}
            {comparison && (
              <button type="button" onClick={swap} className={toolButton}>
                <ArrowLeftRight size={16} aria-hidden="true" /> Intercambiar
                compras
              </button>
            )}
          </div>
        </div>
        <section
          aria-label="Ejemplos de compra"
          className="v3-card mb-4 flex flex-col gap-x-6 gap-y-3 !p-4 sm:!px-5 xl:flex-row xl:items-center"
        >
          <p className="shrink-0 text-sm font-semibold">Prueba con un caso</p>
          <ToolSelect
            aria-label="Cargar un ejemplo"
            value={scenario ?? ""}
            onChange={(event) => chooseScenario(Number(event.target.value))}
            className="md:hidden"
          >
            <option value="" disabled>
              Tus propios datos
            </option>
            {scenarios.map((item, index) => (
              <option key={item.label} value={index}>
                {item.label}
              </option>
            ))}
          </ToolSelect>
          <div className="hidden shrink-0 md:block">
            <div className="v3-seg">
              {scenarios.map((item, index) => (
                <button
                  type="button"
                  key={item.label}
                  aria-pressed={scenario === index}
                  onClick={() => chooseScenario(index)}
                  className="v3-seg__item"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <p className="max-w-xl text-sm leading-6 text-v3-soft">
            {scenario === null
              ? "Estás usando tus propios datos. El resultado se actualiza al editar."
              : scenarios[scenario].explanation}
          </p>
        </section>
      </div>
      {comparison && (
        <div className="mb-4 md:hidden">
          <a
            href="#resultado"
            className="flex min-h-14 items-center justify-between gap-4 rounded-v3-md bg-v3-wash px-4 py-3 text-sm font-semibold text-v3-accent"
          >
            <span className="tabular-nums">
              {delta?.ok
                ? `${delta.percent > 0 ? "+" : ""}${number(delta.percent)}% por unidad`
                : "Completa ambas compras"}
            </span>
            <span className="inline-flex shrink-0 items-center gap-2">
              Ver detalle
              <ArrowRight size={16} aria-hidden="true" />
            </span>
          </a>
          <div
            className="v3-seg v3-seg--block mt-4"
            aria-label="Compra a editar"
          >
            {(
              [
                { id: "previous", label: "Editar anterior" },
                { id: "current", label: "Editar actual" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={mobilePurchase === item.id}
                onClick={() => setMobilePurchase(item.id)}
                className="v3-seg__item"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div
        className={`v3-card v3-card--panel v3-card--flush grid ${comparison ? "lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_380px]" : "lg:grid-cols-2"}`}
      >
        <div className="flex min-w-0 flex-col">
          <div
            className={`grid flex-1 divide-v3-line ${comparison ? "md:grid-cols-2 md:divide-x" : ""}`}
          >
            <div
              className={`min-w-0 p-5 xl:p-8 ${comparison && mobilePurchase !== "previous" ? "hidden md:block" : ""}`}
            >
              <PurchaseFields
                id="previous"
                title={
                  comparison ? "Compra anterior" : "Los datos de tu compra"
                }
                badge={comparison ? "A" : undefined}
                value={previous}
                onChange={(value) => changePurchase("previous", value)}
                resetVersion={resetVersion}
              />
            </div>
            {comparison && (
              <div
                className={`min-w-0 p-5 xl:p-8 ${mobilePurchase !== "current" ? "hidden md:block" : ""}`}
              >
                <PurchaseFields
                  id="current"
                  title="Compra actual"
                  badge="B"
                  value={current}
                  onChange={(value) => changePurchase("current", value)}
                  resetVersion={resetVersion}
                />
              </div>
            )}
          </div>
          <V3Disclosure
            summary="¿Qué datos tengo que ingresar?"
            className="px-5 xl:px-8"
          >
            <p className="text-[15px]">
              Envases son las cajas, bolsas o bidones comprados. Para seis
              bolsas de un kilo, ingresa 6 envases y contenido 1 kg. Para una
              bolsa de 500 gramos, ingresa contenido 500 g. Usa números sin
              separador de miles; se admite coma o punto decimal. Si ingresas un
              total neto, no marques IVA incluido.
            </p>
          </V3Disclosure>
        </div>
        <section
          id="resultado"
          tabIndex={-1}
          aria-label="Resultado del cálculo"
          className="scroll-mt-24 border-t border-v3-line bg-v3-sunk p-5 focus-visible:!-outline-offset-2 lg:border-l lg:border-t-0 lg:px-6 xl:p-8"
        >
          <div className="lg:sticky lg:top-28">
            <div className="flex items-start justify-between gap-3">
              <p className="v3-h3">
                {comparison
                  ? "La diferencia real por unidad"
                  : "Costo neto por unidad"}
              </p>
              <span className="mt-1 text-[13px] font-medium text-v3-muted">
                RESULTADO
              </span>
            </div>
            <div className="mt-6">
              {!a.ok || (comparison && !b.ok) ? (
                <div className="rounded-v3-md border border-dashed border-v3-line-strong p-5">
                  <p className="text-lg font-semibold">
                    Aquí aparecerá tu resultado.
                  </p>
                  <p className="mt-3 text-sm leading-7 text-v3-soft">
                    Completa precio, envases y contenido con valores mayores que
                    cero. No calculamos sobre una compra incompleta.
                  </p>
                  <a
                    href="#previous-price"
                    className={resourceLinkClass + " mt-3 text-sm"}
                    onClick={() => setMobilePurchase("previous")}
                  >
                    Ir a los datos de la compra ↑
                  </a>
                </div>
              ) : comparison ? (
                delta?.ok ? (
                  <>
                    <p className="v3-figure break-words !text-[clamp(2.75rem,1.8rem+3vw,4rem)]">
                      {delta.percent > 0 ? "+" : ""}
                      {number(delta.percent)}
                      <span className="text-[.55em]">%</span>
                    </p>
                    <p className="mt-4 leading-7 text-v3-soft">
                      {Math.abs(delta.percent) < 0.005
                        ? "El costo se mantiene."
                        : delta.percent > 0
                          ? "La compra actual cuesta más por unidad."
                          : "La compra actual cuesta menos por unidad."}
                    </p>
                    <dl className="mt-6 space-y-5 text-sm">
                      {b.ok && (
                        <>
                          {[
                            {
                              label: "Anterior",
                              cost: a.value.unitCost,
                              color: "bg-v3-control",
                            },
                            {
                              label: "Actual",
                              cost: b.value.unitCost,
                              color: "bg-v3-brand",
                            },
                          ].map((item) => (
                            <div key={item.label}>
                              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                                <dt className="text-v3-soft">{item.label}</dt>
                                <dd className="font-semibold tabular-nums">
                                  {money(item.cost, a.value.currency)} /{" "}
                                  {a.value.unit}
                                </dd>
                              </div>
                              <div
                                aria-hidden="true"
                                className="mt-2 h-2 overflow-hidden rounded-full bg-v3-wash"
                              >
                                <div
                                  className={`h-full origin-left rounded-full ${item.color} transition-transform duration-200 motion-reduce:transition-none`}
                                  style={{
                                    transform: `scaleX(${item.cost / Math.max(a.value.unitCost, b.value.unitCost)})`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                          <div className="flex flex-wrap justify-between gap-2 border-t border-v3-line pt-4">
                            <dt className="text-v3-soft">
                              Diferencia por {a.value.unit}
                            </dt>
                            <dd className="font-semibold tabular-nums">
                              {money(delta.difference, a.value.currency)}
                            </dd>
                          </div>
                        </>
                      )}
                    </dl>
                  </>
                ) : (
                  <p className="v3-body rounded-v3-md border border-dashed border-v3-line-strong p-5">
                    {delta?.error}
                  </p>
                )
              ) : (
                <>
                  <p className="v3-figure break-words">
                    {money(a.value.unitCost, a.value.currency)}
                  </p>
                  <p className="mt-3 text-lg text-v3-soft">
                    por {a.value.unit}
                  </p>
                  <dl className="mt-8 space-y-4 border-t border-v3-line pt-6 text-sm">
                    <div>
                      <dt className="text-v3-soft">Cantidad total</dt>
                      <dd className="mt-1 font-semibold tabular-nums">
                        {number(a.value.quantity, 6)} {a.value.unit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-v3-soft">
                        Total sin IVA, con descuento aplicado
                      </dt>
                      <dd className="mt-1 font-semibold tabular-nums">
                        {money(a.value.netTotal, a.value.currency)}
                      </dd>
                    </div>
                  </dl>
                </>
              )}
            </div>
            {comparison && delta?.ok && b.ok && (
              <div className="mt-5 border-t border-v3-line pt-5">
                <p className="text-sm font-medium">Impacto en esta compra</p>
                <p className="mt-2 break-words text-2xl font-semibold tabular-nums">
                  {money(
                    Math.abs(delta.difference * b.value.quantity),
                    b.value.currency,
                  )}{" "}
                  {delta.difference > 0
                    ? "más"
                    : delta.difference < 0
                      ? "menos"
                      : "de diferencia"}
                </p>
                <p className="mt-2 text-[13px] leading-5 text-v3-soft">
                  Para los {number(b.value.quantity, 6)} {b.value.unit}{" "}
                  actuales, frente al costo por unidad de la compra anterior.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={download}
              disabled={!a.ok || (comparison && (!b.ok || !delta?.ok))}
              className="v3-btn v3-btn--block mt-7"
            >
              <Download size={16} aria-hidden="true" /> Descargar resultado CSV
            </button>
            <div className="mt-3">
              <ResultAnnouncement
                text={summary || "Completa los datos para calcular."}
              />
              <CopyResult text={summary} disabled={!summary} />
            </div>
            <p role="status" className="mt-2 text-[13px] text-v3-ok">
              {downloaded ? "CSV preparado. Revisa tus descargas." : ""}
            </p>
            {downloadError && (
              <p role="alert" className="mt-3 text-sm leading-6 text-v3-danger">
                {downloadError}
              </p>
            )}
            <p className="mt-4 text-[13px] leading-5 text-v3-muted">
              Cálculo orientativo. No incluye flete, merma ni otros gastos. No
              calcula crédito fiscal ni reemplaza una revisión contable.
            </p>
          </div>
        </section>
      </div>
      {a.ok && (
        <section
          aria-label="Desglose del cálculo"
          className="v3-card mt-6 max-md:!p-5 grid gap-x-12 gap-y-6 lg:grid-cols-[.7fr_1.3fr] lg:items-center"
        >
          <div>
            <h2 className="v3-h3">Sigue la cuenta.</h2>
            <p className="mt-2 text-[15px] leading-6 text-v3-soft">
              {comparison
                ? "La misma fórmula en ambas compras."
                : "Del envase al costo que puedes comparar."}{" "}
              Sin redondear los cálculos intermedios.
            </p>
          </div>
          <div className="space-y-4">
            {[
              { label: comparison ? "Anterior" : "Tu compra", result: a },
              ...(comparison ? [{ label: "Actual", result: b }] : []),
            ].map(
              ({ label, result }) =>
                result.ok && (
                  <div
                    key={label}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-2 text-lg tabular-nums"
                  >
                    <span className="w-full text-sm font-medium text-v3-muted sm:w-20">
                      {label}
                    </span>
                    <span>
                      {money(result.value.netTotal, result.value.currency)}{" "}
                      <span className="text-sm text-v3-soft">netos</span>
                    </span>
                    <span aria-label="dividido por">÷</span>
                    <span>
                      {number(result.value.quantity, 6)} {result.value.unit}
                    </span>
                    <span>=</span>
                    <strong className="text-v3-accent">
                      {money(result.value.unitCost, result.value.currency)} /{" "}
                      {result.value.unit}
                    </strong>
                  </div>
                ),
            )}
          </div>
        </section>
      )}
      <ToolDecision kind={comparison ? "variation" : "cost"} />
      <ResourceNextStep path={path} />
      <section className="v3-block grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:gap-16">
        <h2 className={toolHeading}>La cuenta, sin letra chica.</h2>
        <V3Prose>
          <p>
            <strong>
              Costo unitario = total neto con descuento ÷ cantidad total.
            </strong>{" "}
            Multiplicamos envases por contenido y convertimos gramos a kilos o
            mililitros a litros. No mezclamos peso y volumen.
          </p>
          {comparison && (
            <p>
              Variación = (costo actual − costo anterior) ÷ costo anterior ×
              100. Compara el mismo insumo, calidad y moneda: un resultado menor
              no significa por sí solo una mejor compra.
            </p>
          )}
          <p>
            Si marcas IVA incluido, dividimos el precio descontado por (1 + tasa
            / 100). Si ya ingresaste un precio neto, deja esa opción desmarcada.
            El descuento se aplica una sola vez sobre el total.
          </p>
          <p>
            Los datos de esta calculadora no se guardan ni se envían a un
            servidor. Al recargar vuelves al ejemplo. Ingresa números sin
            separadores de miles; puedes usar coma o punto decimal.
          </p>
          <Link
            className={resourceLinkClass}
            to={
              comparison
                ? "/herramientas/costo-unitario"
                : "/herramientas/variacion-costos"
            }
          >
            {comparison ? "Calcular una sola compra" : "Comparar dos compras"}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </V3Prose>
      </section>
      <ToolQuestions
        faqs={faqs}
        title={
          comparison
            ? "Compara el costo, no solo la etiqueta."
            : "Del envase a una unidad comparable."
        }
      />
    </ResourceLayout>
  );
}
