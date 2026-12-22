import { useState } from "react";
import { Copy, Download, RotateCcw } from "lucide-react";
import comparisons from "@/content/comparisons.json";
import { V3Callout, V3Card } from "@/components/v3/ds/V3Surface";
import { comparisonDecisions } from "@/content/comparisonDecisions";

type Guide = typeof comparisons[number];
const control = "v3-btn v3-btn--ghost !min-h-11 !px-4 !text-sm";

export function ComparisonReadiness({ guide, priorities }: { guide: Guide; priorities: string[] }) {
  const [checked, setChecked] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const brief = comparisonDecisions[guide.brand];
  const text = () => `# Ruka vs. ${guide.brand}: antes de decidir\n\n${brief.question}\n\n## Puntos por revisar\n${guide.migration.map((item, i) => `- [${checked.includes(i) ? "x" : " "}] ${item}`).join("\n")}\n\n## Mis prioridades\n${guide.rows.filter(row => priorities.includes(row.task)).map(row => `### ${row.task}\nRuka: ${row.ruka}\n${guide.brand}: ${row.alternative}\nFuente: ${guide.sources[row.source].url}`).join("\n\n") || "Sin prioridades marcadas."}\n\n## Compra de referencia\n${brief.inspect.map(item => `- ${item}`).join("\n")}\n\n## Notas de mi equipo\n${note.trim() || "Sin notas todavía."}\n\n## Alcance\nRuka: ${guide.rukaFit}\n\n${guide.brand}: ${guide.otherFit}\n\nConservar y conectar: ${guide.coexist}\n\n## Fuentes oficiales de ${guide.brand}\n${guide.sources.map(source => `- ${source.label}: ${source.url}`).join("\n")}\n\nGuía escrita por Ruka; no es una prueba del servicio de ${guide.brand}. Revisión de fuentes: ${guide.reviewedAt}. Marcar un punto solo registra tu revisión; no certifica capacidades.\n\nhttps://www.ruka.ai/comparar/${guide.slug}\n`;
  async function copy() {
    try { await navigator.clipboard.writeText(text()); setStatus("Puedes pegarla y compartirla con tu equipo."); }
    catch { setStatus("No se pudo copiar. Puedes seleccionar el texto en «Ver mi pauta» o descargarla."); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([text()], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = `${guide.slug}-mi-pauta.md`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Pauta preparada para descargar. Incluye tus notas y las fuentes.");
  }
  return <section id="antes-de-cambiar" aria-labelledby="comparison-readiness-title" className="v3-block">
    <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div><p className="v3-page-head__eyebrow">De la comparación a tu decisión</p><h2 id="comparison-readiness-title" className="v3-h2">Llévate una pauta.<br />No otra lista de dudas.</h2><p className="v3-body mt-5">Marca lo que ya revisaste y anota lo que importa para tu equipo. Puedes copiar o descargar la pauta sin registrarte.</p><p className="v3-small mt-5 max-w-md !leading-6 text-v3-muted">Las marcas y notas se usan solo en esta página: no se envían a Ruka y se borran al salir o recargar. Descárgalas si quieres conservarlas. No incluyas credenciales ni datos de clientes.</p></div>
      <V3Card variant="panel"><div className="flex items-baseline justify-between gap-4"><h3 className="text-lg font-semibold leading-snug">Antes de cambiar o sumar una herramienta</h3><span aria-live="polite" className="shrink-0 text-sm tabular-nums text-v3-soft">{checked.length} / {guide.migration.length}</span></div><div role="progressbar" aria-label="Puntos que has revisado" aria-valuenow={checked.length} aria-valuemin={0} aria-valuemax={guide.migration.length} className="mt-4 h-1.5 overflow-hidden rounded-full bg-v3-line-strong"><div className="h-full bg-v3-accent transition-[width] duration-150 motion-reduce:transition-none" style={{ width: `${checked.length / guide.migration.length * 100}%` }} /></div>
        <ul className="mt-3 divide-y divide-v3-line">{guide.migration.map((item, i) => <li key={item}><label className="flex min-h-12 cursor-pointer items-start gap-4 py-4"><input type="checkbox" checked={checked.includes(i)} onChange={() => { setChecked(current => current.includes(i) ? current.filter(value => value !== i) : [...current, i]); setStatus(""); setConfirmReset(false); }} className="v3-mkt-check mt-0.5" /><span className="leading-7 text-v3-soft">{item}</span></label></li>)}</ul>
        {checked.length === guide.migration.length && <V3Callout tone="ok"><p>Pauta revisada. Confirma el alcance con cada proveedor antes de contratar.</p></V3Callout>}
        <label htmlFor="comparison-note" className="v3-label mt-6">Qué necesitas resolver tú <span className="font-normal text-v3-muted">(opcional)</span></label><textarea id="comparison-note" value={note} maxLength={600} onChange={event => { setNote(event.target.value); setStatus(""); setConfirmReset(false); }} aria-describedby="comparison-note-help" rows={3} placeholder="Por ejemplo: conservar el ERP y dejar de ingresar compras a mano." className="v3-input resize-y" /><p id="comparison-note-help" className="v3-hint text-right tabular-nums">{note.length} / 600 caracteres</p>
        <div className="mt-4 border-t border-v3-line pt-4"><p className="text-sm leading-6 text-v3-soft">{priorities.length ? `La pauta incluye ${priorities.length} ${priorities.length === 1 ? "prioridad" : "prioridades"} de la comparación: ${priorities.join(", ")}.` : "También puedes incluir las tareas que más te importan."}</p><a href="#comparacion" className="v3-text-link text-sm">{priorities.length ? "Revisar mis prioridades" : "Marcar prioridades"}</a></div>
        <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={copy} className={control}><Copy size={16} aria-hidden="true" />Copiar lista</button><button type="button" onClick={download} className={control}><Download size={16} aria-hidden="true" />Descargar pauta (.md)</button>{(checked.length > 0 || note) && <button type="button" onClick={() => setConfirmReset(true)} className={control}><RotateCcw size={16} aria-hidden="true" />Limpiar revisión y notas</button>}</div>
        {confirmReset && <V3Callout tone="warn" className="mt-4"><p>¿Borrar tu revisión de los tres puntos y tus notas? Las prioridades se conservan.</p><div className="mt-3 flex flex-wrap gap-3"><button type="button" className={control} onClick={() => { setChecked([]); setNote(""); setConfirmReset(false); setStatus("Revisión y notas borradas. Tus prioridades se conservan."); }}>Sí, limpiar</button><button type="button" className={control} onClick={() => setConfirmReset(false)}>Conservar notas</button></div></V3Callout>}
        <p role="status" className="mt-3 min-h-6 text-sm leading-6 text-v3-soft">{status}</p>
        <details className="v3-disclosure"><summary>Ver mi pauta antes de compartir</summary><pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-v3-md border border-v3-line bg-v3-sunk p-5 font-[family-name:var(--v3-font)] text-sm leading-7 text-v3-soft">{text()}</pre></details>
      </V3Card>
    </div>
  </section>;
}
