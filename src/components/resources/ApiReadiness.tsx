import { useState } from "react";
import { ArrowUpRight, Copy, Download, RotateCcw } from "lucide-react";
import { apiCatalog, apiErrorHelp } from "@/content/developerExperience";
import { downloadDeveloperFile } from "@/utils/developerWorkbench";
import { V3Card } from "@/components/v3/ds/V3Surface";

const checks = [
  { title: "Acceso y empresas confirmados", text: "Probé la clave y los permisos de la operación sobre una cuenta autorizada.", anchor: "primer-request" },
  { title: "Clave fuera del frontend", text: "La credencial está en el servidor; no aparece en código público ni logs.", anchor: "primer-request" },
  { title: "Identidades y unidades resueltas", text: "Definí equivalencias de IDs, precisión decimal y tratamiento de valores null.", anchor: "contrato" },
  { title: "Todas las páginas recorridas", text: "Uso el mecanismo correcto de continuación y guardo el avance después de persistir.", anchor: "contrato" },
  { title: "Errores con una salida definida", text: "Distingo permisos, parámetros, conflictos y fallos transitorios; limito los reintentos.", anchor: "errores" },
  { title: "Webhooks protegidos, si los uso", text: "Verifico firma, persisto antes del 2xx y proceso sin duplicar efectos. Si no uso webhooks, lo marco como revisado sin aplicación.", anchor: "webhooks" },
  { title: "Reconciliación y recuperación probadas", text: "Comprobé qué ocurre con datos atrasados, repetidos y una ejecución interrumpida.", anchor: "contrato" },
  { title: "Resultado contrastado con Ruka", text: "Revisé el resultado en destino contra los documentos de la cuenta autorizada.", anchor: "guias-api" },
];

export function ApiReadiness() {
  const [checked, setChecked] = useState<number[]>([]);
  const [status, setStatus] = useState("");
  const text = () => `# Revisión de integración con Ruka\n\nPauta personal, no validación automática ni certificación de Ruka.\nReferencia: https://www.ruka.ai/desarrolladores\n\n${checks.map((item, i) => `- [${checked.includes(i) ? "x" : " "}] ${item.title}\n  ${item.text}`).join("\n")}\n\n${checked.length} de ${checks.length} puntos marcados por la persona que revisa.\n`;
  async function copy() { try { await navigator.clipboard.writeText(text()); setStatus("Pauta copiada con tus selecciones."); } catch { setStatus("No pudimos copiar. Puedes descargar la pauta."); } }
  function download() { try { downloadDeveloperFile(text(), "ruka-api-pauta-integracion.md", "text/markdown"); setStatus("Pauta descargada con tus selecciones."); } catch { setStatus("No pudimos descargar. Puedes copiar la pauta."); } }
  return <section id="antes-de-produccion" aria-labelledby="readiness-title" className="v3-block grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
    <div>
      <h2 id="readiness-title" className="v3-h2">Antes de ponerlo a trabajar.</h2>
      <p className="v3-body mt-5">Una pauta para llevar a tu equipo. Marca lo que ya revisaste y descarga los pendientes.</p>
      <p className="mt-8 flex items-baseline gap-2"><span className="v3-figure">{checked.length}</span><span className="text-v3-muted"> / {checks.length} revisados</span></p>
      <progress aria-label="Puntos revisados por ti" value={checked.length} max={checks.length} className="mt-4 block h-1.5 w-full max-w-sm appearance-none overflow-hidden rounded-full border-0 bg-v3-line-strong [&::-webkit-progress-bar]:bg-v3-line-strong [&::-webkit-progress-value]:bg-v3-accent [&::-moz-progress-bar]:bg-v3-accent" />
      <p className="v3-hint max-w-sm !mt-4">Se conserva solo mientras estás en esta página. Marcar todo no verifica tu implementación ni habilita la API.</p>
      <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={copy} className="v3-btn v3-btn--ghost"><Copy size={16} aria-hidden="true" />Copiar pauta</button><button type="button" onClick={download} className="v3-btn v3-btn--ghost"><Download size={16} aria-hidden="true" />Descargar</button></div>
      <p role="status" className="v3-small mt-3 text-v3-soft">{status}</p>
    </div>
    <V3Card variant="panel" className="!py-2 sm:!py-3">
      <div className="divide-y divide-v3-line">{checks.map((item, i) => <div key={item.title} className="flex items-start gap-2 py-3">
        <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-4 py-1.5"><input type="checkbox" checked={checked.includes(i)} onChange={event => { setChecked(old => event.target.checked ? [...old, i] : old.filter(value => value !== i)); setStatus(""); }} className="v3-mkt-check mt-0.5" /><span><span className="block font-semibold">{item.title}</span><span className="mt-1 block text-sm leading-6 text-v3-muted">{item.text}</span></span></label>
        <a href={`#${item.anchor}`} aria-label={`Revisar documentación: ${item.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-v3-sm text-v3-accent hover:bg-v3-wash"><ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>)}</div>
      <div className="border-t border-v3-line py-2"><button type="button" disabled={!checked.length} onClick={() => { setChecked([]); setStatus("Selecciones restablecidas."); }} className="v3-text-link text-sm disabled:text-v3-muted disabled:no-underline"><RotateCcw size={15} aria-hidden="true" />Restablecer la pauta</button></div>
    </V3Card>
  </section>;
}

export function ApiErrorGuide() {
  const [selected, setSelected] = useState("401");
  return <section id="errores" className="v3-block" aria-labelledby="errors-title">
    <h2 id="errors-title" className="v3-h2">Un error. Un siguiente paso claro.</h2><p className="v3-body mt-5">El estado HTTP es el comienzo, no el diagnóstico completo. Consulta también el código del cuerpo y la operación que llamaste.</p>
    <V3Card variant="panel" flush className="mt-8 grid md:grid-cols-[220px_minmax(0,1fr)]">
      <div className="grid grid-cols-2 gap-1 border-b border-v3-line bg-v3-sunk p-3 sm:grid-cols-4 md:flex md:flex-col md:border-b-0 md:border-r md:p-4" role="group" aria-label="Elegir estado HTTP">{apiErrorHelp.map(([status]) => <button type="button" key={status} aria-pressed={selected === status} aria-controls={`http-help-${status}`} onClick={() => setSelected(status)} className="v3-seg__item w-full !justify-start !gap-3 !px-4 !text-left !font-mono">HTTP {status}</button>)}</div>
      <div className="min-w-0 p-5 sm:p-8 lg:p-10">{apiErrorHelp.map(([status, title, help]) => {
        const examples = apiCatalog.entries.flatMap(op => op.responses.filter(response => String(response.status) === status).map(response => ({ op, response }))).filter(item => typeof item.response.body === "object" && item.response.body && "error" in item.response.body);
        const unique = examples.filter((item, i) => examples.findIndex(other => JSON.stringify(other.response.body) === JSON.stringify(item.response.body)) === i);
        return <article key={status} id={`http-help-${status}`} hidden={selected !== status}>
          <h3 className="v3-h3">{title}</h3><p className="mt-3 max-w-2xl leading-7 text-v3-soft">{help}</p>
          <h4 className="mt-7 text-sm font-semibold text-v3-muted">Códigos del contrato · ejemplos</h4>
          <ul className="mt-2 divide-y divide-v3-line border-y border-v3-line">{unique.map(({ op, response }, i) => <li key={i} className="flex flex-wrap items-center justify-between gap-x-4 py-1.5"><code className="break-all text-sm text-v3-fg">{String((response.body as { error: string }).error)}</code><a href={`${apiCatalog.reference}#${op.id}`} className="v3-text-link text-sm">{op.summary}<ArrowUpRight size={14} aria-hidden="true" /></a></li>)}</ul>
          <p className="v3-hint !mt-4">No todos estos códigos corresponden a todas las operaciones. El enlace lleva al contrato de un endpoint que lo documenta.</p>
        </article>;
      })}</div>
    </V3Card>
  </section>;
}
