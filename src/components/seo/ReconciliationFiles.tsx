import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Download,
  FileSpreadsheet,
  LockKeyhole,
  RotateCcw,
  Search,
  X,
  Upload,
} from "lucide-react";
import { toolButton } from "@/components/resources/ToolActions";
import { ToolSelect } from "@/components/resources/ToolSelect";
import { V3Badge } from "@/components/v3/ds/V3Surface";
import {
  CSV_LIMITS,
  documentLabels,
  fieldLabels,
  mapDocument,
  parseCsv,
  reconcileDocuments,
  resultsCsv,
  sampleCsv,
  suggestMapping,
  type ColumnMapping,
  type CsvResult,
  type CsvTable,
  type DocumentKind,
  type NumberStyle,
} from "@/utils/reconciliationCsv";

type LoadedDocument = {
  name: string;
  table: CsvTable;
  mapping: ColumnMapping;
  style: NumberStyle;
  sample: boolean;
};
const kinds: DocumentKind[] = ["order", "invoice", "receipt"];
const secondary = "v3-text-link text-sm";
const displayNumber = (value: number | null | undefined) =>
  value == null
    ? "No válido"
    : new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 }).format(
        value / 100,
      );
function mappingProblem(item: LoadedDocument, kind: DocumentKind) {
  const fields = (Object.keys(fieldLabels) as (keyof ColumnMapping)[]).filter(
    (field) => kind !== "receipt" || field !== "price",
  );
  const missing = fields.filter(
    (field) => !item.table.headers.includes(item.mapping[field]),
  );
  if (missing.length)
    return (
      "Elige: " + missing.map((field) => fieldLabels[field]).join(", ") + "."
    );
  if (
    new Set(fields.map((field) => item.mapping[field])).size !== fields.length
  )
    return "No uses la misma columna para dos datos distintos.";
  return "";
}

function ComparisonEvidence({ line }: { line: CsvResult }) {
  return (
    <dl className="mt-4 grid gap-4 rounded-v3-md bg-v3-sunk p-4 sm:grid-cols-3 sm:px-5">
      {kinds.map((kind) => (
        <div key={kind}>
          <dt className="text-[13px] font-medium text-v3-muted">
            {documentLabels[kind]}
          </dt>
          <dd className="mt-1 text-sm tabular-nums text-v3-fg">
            {!line.rows[kind].length ? (
              "Sin coincidencia"
            ) : line.rows[kind].length > 1 ? (
              `${line.rows[kind].length} filas: revisar duplicados`
            ) : (
              <>
                <span className="font-semibold">
                  {displayNumber(line[kind]?.quantity)}
                </span>{" "}
                {line.unit}
                {kind !== "receipt" && (
                  <span className="mt-1 block text-[13px] text-v3-soft">
                    Precio neto c/u: {displayNumber(line[kind]?.price)}
                  </span>
                )}
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
function download(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8;" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ReconciliationFiles() {
  const [documents, setDocuments] = useState<
    Partial<Record<DocumentKind, LoadedDocument>>
  >({});
  const [errors, setErrors] = useState<Partial<Record<DocumentKind, string>>>(
    {},
  );
  const [loading, setLoading] = useState<
    Partial<Record<DocumentKind, boolean>>
  >({});
  const [result, setResult] = useState<CsvResult[] | null>(null);
  const [error, setError] = useState("");
  const [tolerance, setTolerance] = useState(0);
  const [onlyReviews, setOnlyReviews] = useState(false);
  const [page, setPage] = useState(0);
  const [downloadError, setDownloadError] = useState("");
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(25);
  const [dragging, setDragging] = useState<DocumentKind | null>(null);
  const [backup, setBackup] = useState<Partial<
    Record<DocumentKind, LoadedDocument>
  > | null>(null);
  const [downloaded, setDownloaded] = useState("");
  const [stale, setStale] = useState(false);
  const versions = useRef<Record<DocumentKind, number>>({
    order: 0,
    invoice: 0,
    receipt: 0,
  });
  const output = useRef<HTMLHeadingElement>(null);
  const loaded = kinds.map((kind) => documents[kind]).filter(Boolean);
  const mixedExample =
    loaded.some((item) => item?.sample) && loaded.some((item) => !item?.sample);
  const mappingProblems = Object.fromEntries(
    kinds.map((kind) => [
      kind,
      documents[kind] ? mappingProblem(documents[kind]!, kind) : "",
    ]),
  );
  const ready =
    !mixedExample &&
    kinds.every(
      (kind) =>
        documents[kind] &&
        !loading[kind] &&
        !errors[kind] &&
        !mappingProblems[kind],
    );
  const reviewCount =
    result?.filter((line) => line.status === "review").length || 0;
  const search = query.trim().toLocaleLowerCase("es");
  const filtered =
    result?.filter(
      (line) =>
        (!onlyReviews || line.status === "review") &&
        (!search ||
          [line.code, line.reference, line.unit, ...line.reasons]
            .join(" ")
            .toLocaleLowerCase("es")
            .includes(search)),
    ) || [];
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  function invalidate() {
    if (result) setStale(true);
    setResult(null);
    setError("");
    setDownloadError("");
    setDownloaded("");
    setPage(0);
  }
  function safeDownload(name: string, content: string) {
    setDownloadError("");
    try {
      download(name, content);
      setDownloaded(name);
    } catch {
      setDownloadError(
        "No pudimos preparar la descarga. Los datos siguen aquí; vuelve a intentarlo en este navegador.",
      );
    }
  }
  function edit(kind: DocumentKind, next: Partial<LoadedDocument>) {
    invalidate();
    setDocuments((current) => ({
      ...current,
      [kind]: { ...current[kind]!, ...next },
    }));
  }
  async function load(kind: DocumentKind, file: File) {
    if (loaded.length) setBackup(documents);
    const version = ++versions.current[kind];
    invalidate();
    setLoading((current) => ({ ...current, [kind]: true }));
    setErrors((current) => ({ ...current, [kind]: "" }));
    setDocuments((current) => ({ ...current, [kind]: undefined }));
    try {
      if (file.size > CSV_LIMITS.bytes)
        throw new Error(
          "El archivo supera los 2 MB. Divide la exportación en lotes.",
        );
      if (!/\.(csv|tsv)$/i.test(file.name))
        throw new Error(
          "Usa un archivo CSV o TSV. En Excel, elige Guardar como → CSV UTF-8.",
        );
      let text: string;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(
          await file.arrayBuffer(),
        );
      } catch {
        throw new Error(
          "No podemos leer el archivo como UTF-8. Vuelve a exportarlo como CSV UTF-8.",
        );
      }
      const table = parseCsv(text);
      if (versions.current[kind] === version)
        setDocuments((current) => ({
          ...current,
          [kind]: {
            name: file.name,
            table,
            mapping: suggestMapping(table.headers),
            style: "comma",
            sample: false,
          },
        }));
    } catch (cause) {
      if (versions.current[kind] === version)
        setErrors((current) => ({
          ...current,
          [kind]:
            cause instanceof Error
              ? cause.message
              : "No pudimos leer este archivo.",
        }));
    } finally {
      if (versions.current[kind] === version)
        setLoading((current) => ({ ...current, [kind]: false }));
    }
  }
  function reset(useExample = false) {
    if (loaded.length) setBackup(documents);
    kinds.forEach((kind) => versions.current[kind]++);
    invalidate();
    setErrors({});
    setLoading({});
    setTolerance(0);
    setOnlyReviews(false);
    setDocuments(
      useExample
        ? Object.fromEntries(
            kinds.map((kind) => {
              const table = parseCsv(sampleCsv[kind]);
              return [
                kind,
                {
                  name: `${kind}-ejemplo.csv`,
                  table,
                  mapping: suggestMapping(table.headers),
                  style: "comma",
                  sample: true,
                },
              ];
            }),
          )
        : {},
    );
  }
  function compare() {
    try {
      if (!ready) throw new Error("Carga los tres archivos antes de comparar.");
      const mapped = Object.fromEntries(
        kinds.map((kind) => {
          const item = documents[kind]!;
          return [
            kind,
            mapDocument(item.table, item.mapping, kind, item.style),
          ];
        }),
      ) as Parameters<typeof reconcileDocuments>[0];
      setResult(reconcileDocuments(mapped, tolerance));
      setError("");
      setPage(0);
      setOnlyReviews(false);
      setQuery("");
      setStale(false);
      requestAnimationFrame(() =>
        output.current?.focus({ preventScroll: false }),
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Revisa los archivos y las columnas elegidas.",
      );
    }
  }
  function remove(kind: DocumentKind) {
    setBackup(documents);
    versions.current[kind]++;
    invalidate();
    setDocuments((d) => ({ ...d, [kind]: undefined }));
    setErrors((e) => ({ ...e, [kind]: "" }));
    setLoading((l) => ({ ...l, [kind]: false }));
  }
  function recover() {
    if (!backup) return;
    kinds.forEach((kind) => versions.current[kind]++);
    invalidate();
    setDocuments(backup);
    setBackup(null);
    setErrors({});
    setLoading({});
  }
  return (
    <section
      id="conciliar-archivos"
      className="scroll-mt-24"
      aria-labelledby="file-comparison-title"
    >
      <ol
        aria-label="Progreso de la conciliación"
        className="v3-card v3-card--flush mb-4 grid grid-cols-3 divide-x divide-v3-line text-[13px] leading-5 sm:text-sm"
      >
        {[
          {
            name: "Carga los archivos",
            detail: loaded.length + " de 3",
            active: !ready && loaded.length < 3,
          },
          {
            name: "Revisa columnas",
            detail: ready
              ? "Listas para comparar"
              : "Referencia, código y unidad",
            active: loaded.length === 3 && !result,
          },
          {
            name: "Resuelve diferencias",
            detail: result
              ? result.length + " cruces"
              : "Resultado descargable",
            active: !!result,
          },
        ].map((step, index) => (
          <li
            key={step.name}
            aria-current={step.active ? "step" : undefined}
            className={
              "p-3 sm:px-6 sm:py-4 " +
              (step.active ? "bg-v3-wash text-v3-fg" : "text-v3-muted")
            }
          >
            <p className="font-semibold">
              <span
                className={
                  "mr-2 tabular-nums " + (step.active ? "text-v3-accent" : "")
                }
              >
                {index + 1}.
              </span>
              {step.name}
            </p>
            <p
              className={
                "mt-1 hidden text-[13px] sm:block " +
                (step.active ? "text-v3-soft" : "")
              }
            >
              {step.detail}
            </p>
          </li>
        ))}
      </ol>
      {backup && (
        <button type="button" onClick={recover} className={secondary + " mb-3"}>
          <RotateCcw size={15} aria-hidden="true" /> Recuperar archivos
          anteriores
        </button>
      )}
      {stale && (
        <p data-tone="warn" className="v3-callout mb-4">
          Cambiaste los datos o las reglas. Compara de nuevo para obtener un
          resultado actualizado.
        </p>
      )}
      {!loaded.length && (
        <details className="v3-disclosure v3-card mb-4 !py-0 max-md:!px-5">
          <summary>Qué preparar antes de cargar tus CSV</summary>
          <div className="grid gap-6 border-t border-v3-line py-6 md:grid-cols-[.85fr_1.15fr] md:gap-10">
            <div>
              <h2 className="v3-h3">Antes de elegir archivos</h2>
              <p className="mt-3 text-[15px] leading-6 text-v3-soft">
                Necesitas una exportación de la orden, otra de la factura y otra
                de lo recibido. Guarda cada una como <strong>CSV UTF-8</strong>.
                Para probar sin preparar nada, carga el caso de ejemplo.
              </p>
            </div>
            <div>
              <p className="mb-3 text-sm font-semibold">
                Así sabemos qué filas comparar
              </p>
              <div className="v3-table-wrap">
                <table className="v3-table min-w-[330px]">
                  <caption className="sr-only">
                    Ejemplo de clave compartida entre los tres documentos
                  </caption>
                  <thead>
                    <tr>
                      {["Documento", "Referencia", "Código", "Unidad"].map(
                        (label) => (
                          <th key={label} scope="col">
                            {label}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {["Orden", "Factura", "Recepción"].map((label) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        <td className="font-semibold text-v3-accent">OC-102</td>
                        <td>TOM-01</td>
                        <td>kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="v3-hint">
                Ejemplo ficticio. La referencia de compra, el código y la unidad
                deben coincidir; los folios de los documentos pueden ser
                distintos.
              </p>
            </div>
          </div>
        </details>
      )}
      <div className="v3-card v3-card--panel v3-card--flush">
        <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-8 sm:py-7">
          <div>
            <h2 id="file-comparison-title" className="v3-h3">
              Compara tus archivos.
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-6 text-v3-soft">
              {loaded.length} de 3 archivos cargados. Revisa las columnas antes
              de comparar.
            </p>
          </div>
          <button type="button" onClick={() => reset()} className={toolButton}>
            <RotateCcw size={16} aria-hidden="true" /> Borrar archivos
          </button>
        </div>
        <div className="flex items-start gap-3 border-y border-v3-line bg-v3-sunk px-5 py-4 text-sm leading-6 text-v3-soft sm:px-8">
          <LockKeyhole
            className="mt-1 shrink-0 text-v3-accent"
            size={17}
            aria-hidden="true"
          />
          <p>
            <strong className="text-v3-fg">
              Tus archivos se quedan en este navegador.
            </strong>{" "}
            No se envían a Ruka. Al recargar la página se descartan todos los
            datos.
          </p>
        </div>
        <div className="border-b border-v3-line px-5 py-4 sm:px-8">
          <p className="sr-only">
            Los tres archivos deben compartir referencia de compra, código y
            unidad. Usa un lote de un solo proveedor y moneda.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => reset(true)}
              className={toolButton}
            >
              Cargar un caso de ejemplo{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a
              href="#limites-csv"
              className="inline-flex min-h-11 items-center text-sm text-v3-soft underline underline-offset-4"
            >
              Ver alcance y límites
            </a>
          </div>
        </div>
        <div className="grid gap-0 divide-y divide-v3-line px-5 sm:px-8 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {kinds.map((kind, index) => {
            const item = documents[kind];
            const fields = (
              Object.keys(fieldLabels) as (keyof ColumnMapping)[]
            ).filter((field) => kind !== "receipt" || field !== "price");
            return (
              <div
                key={kind}
                className="min-w-0 py-6 lg:px-6 lg:first:pl-0 lg:last:pr-0"
              >
                <h3 className="flex items-center gap-3 text-lg font-semibold tracking-[-0.012em]">
                  <span
                    aria-hidden="true"
                    className={`flex size-8 items-center justify-center rounded-v3-sm text-sm ${item ? "bg-v3-ok-wash text-v3-ok" : "bg-v3-wash text-v3-accent"}`}
                  >
                    {item ? <Check size={15} /> : index + 1}
                  </span>
                  {documentLabels[kind]}
                </h3>
                <label
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(kind);
                  }}
                  onDragLeave={() => setDragging(null)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragging(null);
                    const file = event.dataTransfer.files[0];
                    if (event.dataTransfer.files.length > 1) {
                      setErrors((e) => ({
                        ...e,
                        [kind]: "Carga un solo archivo para este documento.",
                      }));
                      return;
                    }
                    if (file) void load(kind, file);
                  }}
                  className={`relative mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-v3-md border border-dashed px-3 text-center transition-colors duration-150 hover:border-v3-accent hover:bg-v3-wash focus-within:ring-2 focus-within:ring-v3-accent motion-reduce:transition-none ${item ? "min-h-12 py-2" : "min-h-36 flex-col gap-3 py-4"} ${dragging === kind ? "border-v3-accent bg-v3-wash ring-2 ring-v3-accent" : errors[kind] ? "border-v3-danger bg-v3-sunk" : "border-v3-control bg-v3-sunk"}`}
                >
                  <Upload
                    size={22}
                    className="text-v3-accent"
                    aria-hidden="true"
                  />
                  <span className="max-w-full break-all text-sm font-semibold">
                    {loading[kind]
                      ? "Leyendo archivo…"
                      : dragging === kind
                        ? "Suelta el archivo aquí"
                        : item
                          ? "Reemplazar archivo"
                          : "Elegir o arrastrar CSV"}
                  </span>
                  <input
                    type="file"
                    accept=".csv,.tsv,text/csv,text/tab-separated-values"
                    aria-label={`Elegir CSV: ${documentLabels[kind]}`}
                    aria-invalid={Boolean(errors[kind])}
                    aria-describedby={`csv-help-${kind}${errors[kind] ? ` csv-error-${kind}` : ""}`}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void load(kind, file);
                      event.target.value = "";
                    }}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </label>
                <p id={`csv-help-${kind}`} className="v3-hint">
                  CSV UTF-8 · Hasta 2 MB y 5.000 filas
                </p>
                <button
                  onClick={() =>
                    safeDownload(
                      `ruka-${kind}-ejemplo.csv`,
                      "\uFEFF" + sampleCsv[kind],
                    )
                  }
                  type="button"
                  className={`${secondary} mt-1`}
                >
                  <Download size={14} aria-hidden="true" /> Descargar ejemplo
                </button>
                {errors[kind] && (
                  <p
                    id={`csv-error-${kind}`}
                    role="alert"
                    data-tone="danger"
                    className="v3-callout mt-3 !p-4 !text-v3-danger"
                  >
                    {errors[kind]}
                  </p>
                )}
                {item && (
                  <div className="mt-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="break-all text-sm font-semibold">
                        <FileSpreadsheet
                          size={16}
                          aria-hidden="true"
                          className="mr-2 inline text-v3-accent"
                        />
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => remove(kind)}
                        aria-label={"Quitar " + documentLabels[kind]}
                        className="grid -mr-3 -mt-3 size-11 shrink-0 place-items-center rounded-v3-md text-v3-soft hover:bg-v3-wash hover:text-v3-fg"
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-[13px] text-v3-soft">
                      {item.table.rows.length} filas de datos
                      {item.sample ? " · Datos ficticios" : ""}
                    </p>
                    <details
                      key={item.name}
                      className="mt-4"
                      open={mappingProblems[kind] ? true : undefined}
                    >
                      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-v3-md bg-v3-wash px-4 text-sm font-semibold text-v3-accent">
                        Revisar columnas
                        <span
                          className={
                            "text-[13px] font-medium " +
                            (mappingProblems[kind]
                              ? "text-v3-danger"
                              : "text-v3-soft")
                          }
                        >
                          {mappingProblems[kind]
                            ? "Falta revisar"
                            : fields.length + " asignadas"}
                        </span>
                      </summary>
                      <div className="mt-5 space-y-5">
                        {fields.map((field) => (
                          <label
                            key={field}
                            className="block text-sm font-semibold text-v3-fg"
                          >
                            {fieldLabels[field]}
                            <ToolSelect
                              aria-label={`${documentLabels[kind]}: ${fieldLabels[field]}`}
                              className="mt-2"
                              value={item.mapping[field]}
                              onChange={(event) =>
                                edit(kind, {
                                  mapping: {
                                    ...item.mapping,
                                    [field]: event.target.value,
                                  },
                                })
                              }
                            >
                              <option value="">Elegir columna</option>
                              {item.table.headers.map((header) => (
                                <option key={header} value={header}>
                                  {header}
                                </option>
                              ))}
                            </ToolSelect>
                            <span
                              className="mt-1.5 block truncate text-[13px] font-normal text-v3-muted"
                              title={
                                item.table.rows[0]?.[
                                  item.table.headers.indexOf(
                                    item.mapping[field],
                                  )
                                ]
                              }
                            >
                              Primera fila:{" "}
                              {item.table.rows[0]?.[
                                item.table.headers.indexOf(item.mapping[field])
                              ] || "—"}
                            </span>
                          </label>
                        ))}
                        <label className="block text-sm font-semibold text-v3-fg">
                          Formato de los números
                          <ToolSelect
                            aria-label={`${documentLabels[kind]}: formato numérico`}
                            value={item.style}
                            className="mt-2"
                            onChange={(event) =>
                              edit(kind, {
                                style: event.target.value as NumberStyle,
                              })
                            }
                          >
                            <option value="comma">
                              1.234,50 · Decimal con coma
                            </option>
                            <option value="dot">
                              1,234.50 · Decimal con punto
                            </option>
                          </ToolSelect>
                        </label>
                      </div>
                    </details>
                    {mappingProblems[kind] && (
                      <p
                        role="alert"
                        className="mt-3 text-sm leading-6 text-v3-danger"
                      >
                        {mappingProblems[kind]}
                      </p>
                    )}
                    <details className="mt-3">
                      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-v3-accent">
                        Vista previa de las primeras filas
                      </summary>
                      <div
                        className="v3-table-wrap"
                        tabIndex={0}
                        role="region"
                        aria-label={"Vista previa de " + documentLabels[kind]}
                      >
                        <table className="v3-table !text-[13px]">
                          <caption className="sr-only">
                            Primeras tres filas de {documentLabels[kind]}
                          </caption>
                          <thead>
                            <tr>
                              {fields.map((field) => (
                                <th
                                  key={field}
                                  scope="col"
                                  className="whitespace-nowrap !px-3 !py-2.5"
                                >
                                  {fieldLabels[field]}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {item.table.rows
                              .slice(0, 3)
                              .map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                  {fields.map((field) => (
                                    <td
                                      key={field}
                                      className="max-w-40 truncate !px-3 !py-2.5"
                                      title={
                                        row[
                                          item.table.headers.indexOf(
                                            item.mapping[field],
                                          )
                                        ]
                                      }
                                    >
                                      {row[
                                        item.table.headers.indexOf(
                                          item.mapping[field],
                                        )
                                      ] || "Sin columna"}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                      <p className="v3-hint">
                        Vista del archivo original. El formato numérico elegido
                        se aplica al comparar.
                      </p>
                    </details>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="border-t border-v3-line bg-v3-sunk p-5 sm:p-8">
          <p className="mb-4 text-sm leading-6 text-v3-soft">
            Antes de comparar: misma referencia de compra, código y unidad. Un
            solo proveedor y moneda por lote.
          </p>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <label className="text-sm font-semibold">
              Diferencia de precio permitida
              <ToolSelect
                className="mt-2 sm:w-80"
                value={tolerance}
                onChange={(event) => {
                  invalidate();
                  setTolerance(Number(event.target.value));
                }}
              >
                <option value={0}>0% · El precio debe coincidir</option>
                <option value={1}>Hasta 1% respecto de la orden</option>
                <option value={2}>Hasta 2% respecto de la orden</option>
              </ToolSelect>
            </label>
            <button
              disabled={!ready}
              onClick={compare}
              type="button"
              className="v3-btn"
            >
              Comparar archivos{" "}
              <ArrowRight
                aria-hidden="true"
                className="v3-btn__icon"
                strokeWidth={2.25}
              />
            </button>
          </div>
          {mixedExample ? (
            <p role="alert" className="mt-3 text-sm leading-6 text-v3-danger">
              Hay archivos tuyos mezclados con datos de ejemplo. Reemplaza los
              otros archivos o carga de nuevo el caso de ejemplo antes de
              comparar.
            </p>
          ) : (
            !ready && (
              <p className="mt-3 text-sm text-v3-soft">
                {loaded.length < 3
                  ? "Falta cargar: " +
                    kinds
                      .filter((kind) => !documents[kind])
                      .map((kind) => documentLabels[kind])
                      .join(", ") +
                    "."
                  : "Revisa las columnas señaladas antes de comparar."}
              </p>
            )
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm font-medium text-v3-danger">
              {error}
            </p>
          )}
        </div>
      </div>
      {result && (
        <section
          className="v3-card v3-card--panel v3-card--flush mt-6"
          aria-labelledby="csv-result-title"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 p-5 sm:p-8">
            <div>
              <h2
                id="csv-result-title"
                ref={output}
                tabIndex={-1}
                className="v3-h3 scroll-mt-28 !outline-none"
              >
                {reviewCount
                  ? `${reviewCount} de ${result.length} cruces requieren revisión.`
                  : `${result.length} cruces coinciden bajo estas reglas.`}
              </h2>
              <p className="mt-2 text-sm leading-6 text-v3-soft">
                Se compararon cantidades y precios. Este resultado no autoriza
                pagos.
              </p>
            </div>
            <button
              onClick={() =>
                safeDownload(
                  "ruka-resultado-conciliacion.csv",
                  resultsCsv(result, tolerance),
                )
              }
              type="button"
              className="v3-btn v3-btn--ghost max-sm:!w-full"
            >
              <Download size={17} aria-hidden="true" /> Descargar resultado
              completo
            </button>
          </div>
          <dl className="grid grid-cols-3 divide-x divide-v3-line border-y border-v3-line bg-v3-sunk">
            {[
              { label: "Cruces", value: result.length },
              { label: "Coinciden", value: result.length - reviewCount },
              { label: "Por revisar", value: reviewCount },
            ].map((item) => (
              <div key={item.label} className="px-4 py-5 sm:px-8 sm:py-6">
                <dt className="text-[13px] text-v3-soft">{item.label}</dt>
                <dd className="v3-figure mt-2 !text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 pt-4 sm:px-8">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input
                className="size-5 shrink-0 accent-v3-brand [color-scheme:dark]"
                type="checkbox"
                checked={onlyReviews}
                onChange={(event) => {
                  setOnlyReviews(event.target.checked);
                  setPage(0);
                }}
              />{" "}
              Solo los que requieren revisión
            </label>
            <p role="status" className="text-sm text-v3-soft">
              {filtered.length} cruces · Página {page + 1} de {pages}
            </p>
          </div>
          <div className="grid gap-x-5 gap-y-3 border-b border-v3-line p-5 pt-3 sm:px-8 md:grid-cols-[1fr_auto_auto] md:items-center">
            <label className="relative">
              <span className="sr-only">Buscar en los resultados</span>
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-4 text-v3-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Código, referencia o diferencia…"
                className="v3-input !pl-10"
              />
            </label>
            <label className="flex items-center gap-3 text-sm text-v3-soft">
              Por página
              <ToolSelect
                aria-label="Resultados por página"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(0);
                }}
                className="min-w-24"
              >
                {[25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </ToolSelect>
            </label>
            <button
              type="button"
              disabled={!filtered.length}
              onClick={() =>
                safeDownload(
                  "ruka-conciliacion-filtrada.csv",
                  resultsCsv(filtered, tolerance),
                )
              }
              className={toolButton}
            >
              <Download size={16} aria-hidden="true" /> Descargar selección (
              {filtered.length})
            </button>
          </div>
          {!filtered.length && (
            <div className="p-5 sm:p-8">
              <p className="text-[15px] leading-6 text-v3-soft">
                No hay cruces con estos filtros. El resultado completo sigue
                disponible para descargar.
              </p>
              <button
                type="button"
                className={secondary + " mt-2"}
                onClick={() => {
                  setQuery("");
                  setOnlyReviews(false);
                  setPage(0);
                }}
              >
                Mostrar todos los cruces
              </button>
            </div>
          )}

          <div className="divide-y divide-v3-line">
            {filtered
              .slice(page * pageSize, (page + 1) * pageSize)
              .map((line, index) => (
                <article key={`${page}-${index}`} className="px-5 py-6 sm:px-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="min-w-0 break-all text-base font-semibold">
                      {line.code || "Sin código"}{" "}
                      <span className="font-normal text-v3-soft">
                        · {line.reference || "Sin referencia"} ·{" "}
                        {line.unit || "Sin unidad"}
                      </span>
                    </h3>
                    <V3Badge tone={line.status === "match" ? "ok" : "warn"}>
                      {line.status === "match" ? "Coincide" : "Revisar"}
                    </V3Badge>
                  </div>
                  <ComparisonEvidence line={line} />
                  <p className="mt-3 text-[13px] leading-5 text-v3-muted">
                    Filas de datos · OC: {line.rows.order.join(", ") || "—"} ·
                    Factura: {line.rows.invoice.join(", ") || "—"} · Recepción:{" "}
                    {line.rows.receipt.join(", ") || "—"}
                  </p>
                  {line.reasons.length > 0 && (
                    <ul className="mt-4 space-y-1 rounded-v3-md bg-v3-warn-wash px-5 py-4 text-sm leading-6 text-v3-warn">
                      {line.reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
          </div>
          <div className="grid gap-x-10 gap-y-5 border-t border-v3-line bg-v3-sunk p-5 text-sm leading-6 text-v3-soft sm:p-8 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-v3-fg">
                Si cambia la cantidad
              </h3>
              <p className="mt-1">
                Confirma entregas pendientes o registros faltantes con
                operaciones. Conserva el respaldo de recepción.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-v3-fg">Si cambia el precio</h3>
              <p className="mt-1">
                Revisa con compras el acuerdo y sus condiciones antes de pedir
                una corrección al proveedor.
              </p>
            </div>
          </div>
          {pages > 1 && (
            <nav
              aria-label="Páginas de resultados"
              className="flex justify-between border-t border-v3-line p-5 sm:px-8"
            >
              <button
                type="button"
                className={toolButton}
                disabled={!page}
                onClick={() => setPage(page - 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                className={toolButton}
                disabled={page + 1 >= pages}
                onClick={() => setPage(page + 1)}
              >
                Siguiente
              </button>
            </nav>
          )}
        </section>
      )}
      {downloaded && (
        <p role="status" className="mt-4 text-sm text-v3-ok">
          Descarga preparada: {downloaded}
        </p>
      )}
      {downloadError && (
        <p
          role="alert"
          data-tone="danger"
          className="v3-callout mt-4 !text-v3-danger"
        >
          {downloadError}
        </p>
      )}
      <details
        id="limites-csv"
        className="v3-disclosure v3-card mt-4 scroll-mt-28 !py-0 max-md:!px-5"
      >
        <summary>Qué revisa este cruce y qué queda fuera</summary>
        <div className="v3-disclosure__body space-y-3 text-[15px]">
          <p>
            Compara cantidad pedida, facturada y recibida; precio neto facturado
            frente al de la orden. La referencia debe identificar una misma
            compra de un solo proveedor. Código y unidad deben ser exactamente
            iguales, salvo espacios al comienzo o final. No convierte unidades
            ni homologa nombres.
          </p>
          <p>
            No suma duplicados ni recepciones parciales repetidas: los marca
            para revisión. No valida impuestos, descuentos, notas de crédito,
            moneda, identidad del proveedor, legitimidad de documentos,
            aprobaciones ni datos bancarios. Hasta dos decimales. Una
            coincidencia no significa que el pago esté autorizado.
          </p>
          <p>
            El resultado identifica filas de datos, sin contar el encabezado ni
            líneas vacías. Si varios documentos usan folios distintos, añade
            primero una columna con la referencia de compra compartida. No
            incluyas datos personales que no sean necesarios.
          </p>
        </div>
      </details>
    </section>
  );
}
