import type { ApiOperation } from "@/content/developerExperience";
import { editableParameters } from "@/utils/developerWorkbench";
import { RotateCcw } from "lucide-react";

export function ApiRequestEditor({ operation, values, issues, onChange, onReset }: {
  operation: ApiOperation; values: Record<string, string>; issues: Record<string, string>;
  onChange: (name: string, value: string) => void; onReset: () => void;
}) {
  const fields = editableParameters(operation);
  if (!fields.length) return null;
  return <details className="v3-disclosure mb-6 !border-b">
    <summary><span>Ajustar parámetros del ejemplo <span className="font-normal text-v3-muted">· solo local</span></span></summary>
    <p className="v3-hint !mb-5 max-w-xl !mt-0">Usa datos de ejemplo. No introduzcas claves ni información de clientes. El código se actualiza aquí; ninguna petición se envía.</p>
    <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">{fields.map(field => <div key={field.name} className="min-w-0">
      <label htmlFor={`request-${field.name}`} className="v3-label break-all font-mono">{field.name} <span className="font-[family-name:var(--v3-font)] font-normal text-v3-muted">{field.required ? "· obligatorio" : "· opcional"}</span></label>
      <input id={`request-${field.name}`} type={field.type === "date" ? "date" : "text"} inputMode={field.type === "integer" ? "numeric" : undefined} value={values[field.name] ?? String(field.example)} maxLength={100} aria-invalid={!!issues[field.name]} aria-describedby={`help-${field.name}`} onChange={event => onChange(field.name, event.target.value)} className="v3-input min-w-0" />
      <p id={`help-${field.name}`} data-tone={issues[field.name] ? "danger" : undefined} className="v3-hint">{issues[field.name] || field.description}</p>
    </div>)}</div>
    <button type="button" onClick={onReset} className="v3-text-link my-3 text-sm"><RotateCcw size={15} aria-hidden="true" />Restablecer valores de ejemplo</button>
  </details>;
}

export function ApiSampleFields({ body }: { body: unknown }) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const data = "data" in body ? (body as { data: unknown }).data : body;
  const record = Array.isArray(data) ? data[0] : data;
  if (!record || typeof record !== "object") return null;
  return <details className="v3-disclosure mt-6">
    <summary>Leer los campos de este ejemplo</summary>
    <p className="v3-hint !mb-4 !mt-0">{Array.isArray(data) ? "Primer registro de data." : "Objeto del ejemplo."} Tipos observados en esta respuesta sintética; no reemplazan el esquema del contrato.</p>
    <dl className="mb-6 max-h-80 divide-y divide-v3-line overflow-y-auto rounded-v3-md border border-v3-line bg-v3-sunk px-4">{Object.entries(record).map(([name, value]) => <div key={name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-[13px]">
      <dt className="break-all font-mono font-semibold">{name}</dt><dd className="text-v3-muted">{value === null ? "null · sin valor" : Array.isArray(value) ? `array · ${value.length} elementos` : typeof value === "object" ? "objeto" : typeof value === "string" ? "string · texto" : typeof value === "number" ? "number" : "boolean"}</dd>
    </div>)}</dl>
  </details>;
}
