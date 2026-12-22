import { useState } from "react";
import { ArrowUpRight, Download, LockKeyhole, Search } from "lucide-react";
import { apiCatalog, requestExample, type ApiLanguage, type ApiOperation } from "@/content/developerExperience";
import { downloadDeveloperFile, operationGroup, requestIssues } from "@/utils/developerWorkbench";
import { V3Badge, V3Callout, V3Card } from "@/components/v3/ds/V3Surface";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { ApiRequestEditor, ApiSampleFields } from "./ApiRequestEditor";
import { CodeExample } from "./CodeExample";

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function ParameterRows({ fields }: { fields: ApiOperation["parameters"] }) {
  return <dl className="mt-3 divide-y divide-v3-line">{fields.map(field => <div key={field.name} className="py-4">
    <dt className="flex flex-wrap items-center gap-x-3 gap-y-1"><code className="break-all text-sm font-semibold text-v3-accent">{field.name}</code><span className="rounded-v3-sm bg-v3-wash px-2 py-0.5 font-mono text-[13px] text-v3-soft">{field.type}</span><span className="v3-micro text-v3-muted">{field.location} · {field.required ? "obligatorio" : "opcional"}</span></dt>
    <dd className="mt-2 text-sm leading-6 text-v3-soft">{field.description}
      {field.default !== null && <p className="mt-2 text-v3-muted">Por defecto: <code className="break-all text-v3-soft">{JSON.stringify(field.default)}</code></p>}
      {field.values && <p className="mt-2 text-v3-muted">Admite: <code className="break-all text-v3-soft">{field.values.join(" · ")}</code></p>}
      <p className="mt-2 text-v3-muted">Ejemplo: <code className="break-all text-v3-soft">{JSON.stringify(field.example)}</code></p>
    </dd>
  </div>)}</dl>;
}

function OperationDetail({ operation }: { operation: ApiOperation }) {
  const [language, setLanguage] = useState<ApiLanguage>("curl");
  const [responseIndex, setResponseIndex] = useState(0);
  const [panel, setPanel] = useState<"request" | "parameters" | "responses">("request");
  const [values, setValues] = useState<Record<string, string>>({});
  const [parameterSearch, setParameterSearch] = useState("");
  const [downloadStatus, setDownloadStatus] = useState("");
  const response = operation.responses[responseIndex];
  const issues = requestIssues(operation, values);
  const invalid = Object.keys(issues).length > 0;
  const code = requestExample(operation, language, values);
  const required = operation.parameters.filter(field => field.required);
  const optional = operation.parameters.filter(field => !field.required);
  const matching = operation.parameters.filter(field => normalize(`${field.name} ${field.description}`).includes(normalize(parameterSearch.trim())));
  const mutation = operation.method !== "GET";
  function download() {
    try { downloadDeveloperFile(code, `ruka-${operation.id}.${language === "curl" ? "sh" : "mjs"}`); setDownloadStatus("Ejemplo descargado. Revísalo antes de ejecutarlo en tu servidor."); }
    catch { setDownloadStatus("No pudimos descargar. Puedes copiar el código."); }
  }
  return <div id="operation-detail" className="min-w-0 p-5 sm:p-8 lg:p-10" aria-labelledby="operation-title">
    <div className="flex flex-wrap items-center gap-3"><V3Badge tone={mutation ? "warn" : "ok"} className="font-mono">{operation.method}</V3Badge><span className="v3-small text-v3-muted">{mutation ? "Modifica configuración" : "Solo lectura"}</span></div>
    <h3 id="operation-title" className="v3-h3 mt-4">{operation.summary}</h3>
    <code className="mt-2 block break-all text-sm text-v3-accent">{operation.path}</code>
    <p className="mt-4 max-w-2xl leading-7 text-v3-soft">{operation.description}</p>
    <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-v3-soft"><LockKeyhole size={15} className="mt-1 shrink-0 text-v3-muted" aria-hidden="true" /><span><strong className="font-semibold text-v3-fg">Permiso:</strong> {operation.permission}.</span></p>
    {mutation && <V3Callout tone="warn" className="mt-5"><p>Esta operación cambia la configuración de webhooks. Aquí solo se muestra el ejemplo. {operation.method === "DELETE" ? "Ejecutarlo da de baja el webhook y cancela pendientes; la baja no se puede deshacer." : "Ejecútalo únicamente sobre una cuenta y un destino autorizados."}</p></V3Callout>}
    <div className="v3-seg v3-seg--block my-7" role="group" aria-label="Detalle de la operación">{([['request', 'Petición'], ['parameters', `Parámetros (${operation.parameters.length})`], ['responses', `Respuestas (${operation.responses.length})`]] as const).map(([value, label]) => <button key={value} type="button" aria-label={label} aria-pressed={panel === value} aria-controls={`api-panel-${value}`} onClick={() => setPanel(value)} className="v3-seg__item !flex-wrap !gap-x-1.5 !gap-y-0 !px-1 sm:!px-4">{label.split(" (")[0]}{value !== "request" && <span className="font-normal tabular-nums">({value === "parameters" ? operation.parameters.length : operation.responses.length})</span>}</button>)}</div>
    <div id="api-panel-request" hidden={panel !== "request"}>
      <ApiRequestEditor operation={operation} values={values} issues={issues} onChange={(name, value) => { setValues(old => ({ ...old, [name]: value })); setDownloadStatus(""); }} onReset={() => { setValues({}); setDownloadStatus(""); }} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h4 className="font-semibold">{Object.keys(values).length ? "Tu petición de ejemplo" : "Petición de ejemplo"}</h4><div className="v3-seg" role="group" aria-label="Lenguaje del ejemplo">{([['curl', 'cURL'], ['node', 'Node.js']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={language === value} onClick={() => { setLanguage(value); setDownloadStatus(""); }} className="v3-seg__item">{label}</button>)}</div></div>
      {invalid ? <V3Callout tone="danger" role="status"><p>Revisa los campos marcados arriba. El ejemplo y su descarga estarán disponibles cuando los valores sean válidos.</p></V3Callout> : <div className="[&_pre]:max-h-96"><CodeExample label={`${operation.method} ${operation.path} · ${language === "curl" ? "cURL" : "Node.js"}`} code={code} /></div>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2"><p className="v3-hint max-w-md !mt-0">No se ejecuta desde esta página. RUKA_API_KEY es una variable de tu servidor, nunca del navegador.</p><button type="button" disabled={invalid} onClick={download} className="v3-text-link text-sm disabled:cursor-not-allowed disabled:text-v3-muted disabled:no-underline"><Download size={16} aria-hidden="true" />Descargar ejemplo</button></div>
      <p role="status" className="v3-small mt-1 text-v3-soft">{downloadStatus}</p>
    </div>
    <div id="api-panel-parameters" hidden={panel !== "parameters"}>
      {!!operation.parameters.length && <div className="mb-6"><label htmlFor="api-parameter-search" className="v3-label">Buscar un parámetro</label><input id="api-parameter-search" value={parameterSearch} onChange={event => setParameterSearch(event.target.value)} placeholder="Ej. fecha, company_id, reviewed" type="search" className="v3-input" /></div>}
      {parameterSearch.trim() ? <><p role="status" className="v3-small text-v3-muted">{matching.length} parámetros encontrados</p><ParameterRows fields={matching} />{!matching.length && <button type="button" onClick={() => setParameterSearch("")} className="v3-text-link text-sm">Limpiar búsqueda de parámetros</button>}</> : <>
        <h4 className="font-semibold">Parámetros obligatorios</h4>
        {operation.method === "PATCH" && <p className="mt-2 text-sm leading-6 text-v3-soft">Además del ID, envía al menos un campo modificable. El ejemplo reemplaza la lista de eventos por invoice.reviewed.</p>}
        {required.length ? <ParameterRows fields={required} /> : <p className="mt-2 text-sm leading-6 text-v3-soft">No requiere parámetros adicionales a la autenticación.</p>}
        {optional.length > 0 && <V3Disclosure className="mt-4 [&>div]:!max-w-none" summary={`Ver ${optional.length} parámetros opcionales`}><ParameterRows fields={optional} /></V3Disclosure>}
      </>}
    </div>
    <div id="api-panel-responses" hidden={panel !== "responses"}>
      <label htmlFor="api-response-example" className="v3-label">Respuesta de ejemplo</label>
      <select id="api-response-example" value={responseIndex} onChange={event => setResponseIndex(Number(event.target.value))} className="v3-input">{operation.responses.map((item, index) => <option key={index} value={index}>HTTP {item.status} · {item.label}</option>)}</select>
      <p className={`v3-small my-4 ${response.status < 300 ? "text-v3-ok" : "text-v3-warn"}`}>{response.status === 204 ? "Sin contenido. No intentes leer JSON en una respuesta 204." : response.status < 300 ? "Respuesta de éxito del ejemplo. No acredita una conexión real." : "Respuesta de error del ejemplo. Lee el código del cuerpo, además del estado HTTP."}</p>
      <div className="[&_pre]:max-h-80"><CodeExample code={response.status === 204 ? "// HTTP 204: sin contenido." : typeof response.body === "string" ? response.body : JSON.stringify(response.body, null, 2)} label={`Respuesta sintética · HTTP ${response.status}`} /></div>
      <ApiSampleFields body={response.body} />
      <p className="v3-hint">Variantes del contrato, no respuestas en vivo ni un esquema exhaustivo. Elegir una respuesta aquí no cambia los parámetros de la petición.</p>
    </div>
    <div className="v3-disclosures mt-6"><V3Disclosure summary="Lo importante de esta operación"><ul className="list-disc space-y-2 pl-5 text-[0.9375rem]">{operation.notes.map(note => <li key={note}>{note}</li>)}</ul></V3Disclosure></div>
    <a href={`${apiCatalog.reference}#${operation.id}`} className="v3-text-link mt-4 text-sm">Contrato completo de esta operación <ArrowUpRight size={16} aria-hidden="true" /></a>
  </div>;
}

export function ApiExplorer({ selectedId, onSelect }: { selectedId?: string; onSelect?: (id: string) => void } = {}) {
  const [localId, setLocalId] = useState("v1-purchase-lines");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("Todas");
  const operationId = selectedId ?? localId;
  const operation = apiCatalog.entries.find(item => item.id === operationId) ?? apiCatalog.entries[2];
  const filtered = apiCatalog.entries.filter(item => (group === "Todas" || operationGroup(item) === group) && normalize(`${item.method} ${item.summary} ${item.path}`).includes(normalize(search.trim())));
  const select = (id: string) => { setLocalId(id); onSelect?.(id); };
  return <section id="explorar-api" className="v3-block" aria-labelledby="api-explorer-title">
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4"><div><h2 id="api-explorer-title" className="v3-h2">Del contrato al código.</h2><p className="v3-body mt-5">Diez operaciones. Sus permisos, parámetros y respuestas en un solo lugar. Explora sin conectar una cuenta.</p></div><a href="/api/openapi.json" download className="v3-text-link"><Download size={16} aria-hidden="true" />OpenAPI 3.1</a></div>
    <noscript><p className="mt-4 text-sm leading-7 text-v3-soft">Activa JavaScript para cambiar de operación. El índice completo de endpoints también enlaza a la referencia de cada uno.</p></noscript>
    <V3Card variant="panel" flush className="mt-8 lg:grid lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="min-w-0 border-b border-v3-line bg-v3-sunk p-5 lg:border-b-0 lg:border-r">
        <label htmlFor="api-search" className="v3-label">Buscar operación</label>
        <div className="relative"><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-v3-muted" aria-hidden="true" /><input id="api-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Nombre, ruta o método" className="v3-input !pl-10" /></div>
        <label htmlFor="api-group" className="v3-label mt-4">Familia</label><select id="api-group" value={group} onChange={event => setGroup(event.target.value)} className="v3-input">{["Todas", "Acceso", "Compras", "Webhooks"].map(item => <option key={item}>{item}</option>)}</select>
        <p role="status" className="v3-hint !my-4">{filtered.length} de {apiCatalog.entries.length} operaciones</p>
        {!filtered.length && <div className="py-3"><p className="text-sm leading-6 text-v3-soft">No hay coincidencias. La operación abierta sigue disponible.</p><button type="button" onClick={() => { setSearch(""); setGroup("Todas"); }} className="v3-text-link mt-2 text-sm">Limpiar filtros</button></div>}
        <label htmlFor="api-operation" className="v3-label lg:!hidden">Operación</label>
        <select id="api-operation" value={operationId} onChange={event => select(event.target.value)} className="v3-input lg:!hidden">{!filtered.some(item => item.id === operationId) && <option value={operationId}>{operation.method} · {operation.summary} (abierta)</option>}{filtered.map(item => <option key={item.id} value={item.id}>{item.method} · {item.summary}</option>)}</select>
        <div className="hidden space-y-1 lg:block" role="group" aria-label="Operaciones de la API">{filtered.map(item => <button type="button" key={item.id} onClick={() => select(item.id)} aria-pressed={operationId === item.id} aria-controls="operation-detail" className="v3-seg__item w-full !items-baseline !justify-start !px-3 !py-3 !text-left"><span className="w-12 shrink-0 font-mono text-xs">{item.method}</span><span>{item.summary}</span></button>)}</div>
        <p className="v3-hint border-t border-v3-line pt-4 !mt-5">{operationGroup(operation)} · {operation.summary}<br />Operación abierta; los filtros no la modifican.</p>
      </div>
      <OperationDetail key={operationId} operation={operation} />
    </V3Card>
    <div className="v3-disclosures mt-6"><V3Disclosure className="[&>div]:!max-w-none" summary="Índice completo de endpoints"><div className="grid gap-x-10 gap-y-5 sm:grid-cols-2">{apiCatalog.entries.map(item => <div key={item.id}><a href={`${apiCatalog.reference}#${item.id}`} className="v3-text-link max-w-full text-sm"><code className="break-all">{item.method} {item.path}</code><ArrowUpRight size={15} className="shrink-0" aria-hidden="true" /></a><p className="text-sm leading-6 text-v3-soft">{item.description}</p></div>)}</div></V3Disclosure></div>
  </section>;
}
