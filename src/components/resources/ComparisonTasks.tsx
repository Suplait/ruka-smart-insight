import { useState } from "react";
import { ArrowDown, ArrowUpRight, Bookmark, Copy, RotateCcw, X } from "lucide-react";
import comparisons from "@/content/comparisons.json";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Guide = typeof comparisons[number];

export function ComparisonTasks({ guide, priorities, onPrioritiesChange }: { guide: Guide; priorities: string[]; onPrioritiesChange: (priorities: string[]) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const setPriorities = (next: string[] | ((current: string[]) => string[])) => onPrioritiesChange(typeof next === "function" ? next(priorities) : next);
  const [onlyPriorities, setOnlyPriorities] = useState(false);
  const [message, setMessage] = useState("");
  async function copyPriorities() {
    try {
      await navigator.clipboard.writeText(`Mis prioridades: Ruka vs. ${guide.brand}\n\n${guide.rows.filter(row => priorities.includes(row.task)).map(row => `${row.task}\nRuka: ${row.ruka}\n${guide.brand}: ${row.alternative}\nFuente: ${guide.sources[row.source].url}`).join("\n\n")}\n\nComparativa editorial de Ruka, no prueba del servicio del competidor.\nhttps://www.ruka.ai/comparar/${guide.slug}`);
      setMessage("Prioridades copiadas con el alcance de ambos y sus fuentes.");
    } catch { setMessage("No se pudo copiar. Puedes seleccionar los textos de tus prioridades aquí mismo."); }
  }
  return (
    <section id="comparacion" className="v3-block" aria-labelledby="comparison-tasks-title">
      <h2 id="comparison-tasks-title" className="v3-h2">¿Qué necesitas resolver?</h2>
      <p className="v3-body mt-5">El mismo nombre puede esconder trabajos distintos. Compara el alcance, marca lo que te importa y llévate esas prioridades con sus fuentes.</p>
      <div className="mt-8 sm:hidden"><label htmlFor="comparison-task-mobile" className="v3-label">Mostrar una tarea</label><select id="comparison-task-mobile" value={selected ?? ""} onChange={event => { setSelected(event.target.value || null); setOnlyPriorities(false); setMessage(""); }} aria-controls="comparison-task-results" className="v3-input"><option value="">Todas las tareas</option>{guide.rows.map(row => <option key={row.task} value={row.task}>{row.task}</option>)}</select></div>
      <div className="mt-8 hidden sm:block"><div className="v3-seg" role="group" aria-label="Elegir una tarea para comparar">
        {[null, ...guide.rows.map(row => row.task)].map(task => (
          <button key={task ?? "all"} type="button" aria-pressed={selected === task && !onlyPriorities} aria-controls="comparison-task-results" onClick={() => { setSelected(task); setOnlyPriorities(false); setMessage(""); }} className="v3-seg__item">
            {task ?? "Todas las tareas"}
          </button>
        ))}
      </div></div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 text-sm"><button type="button" onClick={() => { setOnlyPriorities(value => !value); setSelected(null); }} aria-pressed={onlyPriorities} aria-controls="comparison-task-results" className="v3-text-link aria-pressed:underline"><Bookmark size={16} fill={onlyPriorities ? "currentColor" : "none"} aria-hidden="true" />Mis prioridades ({priorities.length})</button>{priorities.length > 0 && <><button type="button" onClick={copyPriorities} className="v3-text-link"><Copy size={16} aria-hidden="true" />Copiar prioridades</button><button type="button" onClick={() => { setPriorities([]); setOnlyPriorities(false); setMessage(""); }} className="v3-text-link !text-v3-soft"><X size={16} aria-hidden="true" />Quitar marcas</button></>}<p className="v3-micro text-v3-muted">Marcas temporales, solo en esta página.</p></div>
      <p aria-live="polite" aria-atomic="true" className="v3-small mt-2 text-v3-muted">{message || (onlyPriorities ? `${priorities.length} tareas marcadas como prioridad.` : selected ? `Mostrando: ${selected}.` : `Las ${guide.rows.length} tareas, con su alcance y respaldo.`)}</p>
      {onlyPriorities && !priorities.length && <V3Card variant="dashed" className="mt-6"><h3 className="v3-h3">Todavía no marcaste una prioridad.</h3><p className="mt-2 leading-7 text-v3-soft">Vuelve a las tareas y marca las que tu equipo necesita resolver.</p><button type="button" onClick={() => setOnlyPriorities(false)} className="v3-text-link mt-3">Ver las seis tareas</button></V3Card>}
      <div className={`mt-6 divide-y divide-v3-line overflow-clip rounded-v3-lg border border-v3-line-strong ${onlyPriorities && !priorities.length ? "hidden" : ""}`} id="comparison-task-results">
        <div className="hidden grid-cols-[0.8fr_1.25fr_1.25fr] items-baseline bg-v3-raise md:grid">
          <span className="px-6 py-5 text-sm text-v3-muted">Alcance por tarea</span>
          <span className="bg-v3-wash px-6 py-5 text-xl font-semibold text-v3-accent">Ruka</span>
          <span className="px-6 py-5 text-xl font-semibold">{guide.brand}</span>
        </div>
        {guide.rows.map((row, index) => (
          <div key={row.task} hidden={onlyPriorities ? !priorities.includes(row.task) : selected !== null && selected !== row.task}>
            <article className="grid md:grid-cols-[0.8fr_1.25fr_1.25fr]">
              <div className="p-5 pb-4 md:p-6"><span className="font-mono text-[13px] tabular-nums text-v3-muted">{String(index + 1).padStart(2, "0")}</span><h3 className="mt-1 text-lg font-semibold leading-snug">{row.task}</h3><button type="button" aria-label={`Priorizar ${row.task}`} aria-pressed={priorities.includes(row.task)} onClick={() => { setPriorities(current => current.includes(row.task) ? current.filter(task => task !== row.task) : [...current, row.task]); setMessage(""); }} className={`v3-text-link mt-1 text-sm ${priorities.includes(row.task) ? "" : "!text-v3-muted hover:!text-v3-fg"}`}><Bookmark size={16} fill={priorities.includes(row.task) ? "currentColor" : "none"} aria-hidden="true" />{priorities.includes(row.task) ? "Mi prioridad" : "Priorizar"}</button></div>
              <div className="bg-v3-wash p-5 md:p-6">
                <p className="mb-2 text-sm font-semibold text-v3-accent md:hidden">Ruka</p>
                <p className="leading-7 text-v3-fg">{row.ruka}</p>
              </div>
              <div className="p-5 md:p-6">
                <p className="mb-2 text-sm font-semibold md:hidden">{guide.brand}</p>
                <p className="leading-7 text-v3-soft">{row.alternative}</p>
                <div className="mt-2 flex flex-wrap gap-x-5 text-sm">
                <Dialog><DialogTrigger asChild><button type="button" aria-label={`Fuente sobre ${row.task}: ${guide.sources[row.source].label}`} className="v3-text-link">Ver respaldo <span className="font-normal">[{row.source + 1}]</span><ArrowUpRight size={14} aria-hidden="true" /></button></DialogTrigger><DialogContent className="max-h-[85dvh] w-[calc(100vw_-_2rem)] overflow-y-auto !rounded-v3-lg border-v3-line-strong bg-v3-raise text-v3-fg motion-reduce:!animate-none [&>button]:right-2 [&>button]:top-2 [&>button]:flex [&>button]:min-h-11 [&>button]:min-w-11 [&>button]:items-center [&>button]:justify-center"><DialogTitle className="pr-10 text-xl leading-7">{guide.sources[row.source].label}</DialogTitle><DialogDescription className="leading-7">Fuente oficial utilizada para comparar «{row.task}». No equivale a una prueba de este servicio ni confirma el alcance de una integración con Ruka.</DialogDescription><p className="leading-7 text-v3-soft">{row.alternative}</p><a href={guide.sources[row.source].url} target="_blank" rel="noopener noreferrer" className="v3-btn v3-btn--ghost justify-self-start">Abrir fuente oficial <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only">(abre en otra pestaña)</span></a><p className="break-words text-sm text-v3-muted">{new URL(guide.sources[row.source].url).hostname}</p></DialogContent></Dialog>
                <a href={`#fuente-${row.source + 1}`} className="v3-text-link !gap-1 !font-normal !text-v3-muted hover:!text-v3-fg">Bibliografía<ArrowDown size={13} aria-hidden="true" /></a>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
      {(selected || onlyPriorities) && <button type="button" onClick={() => { setSelected(null); setOnlyPriorities(false); setMessage(""); }} className="v3-text-link mt-4"><RotateCcw size={16} aria-hidden="true" /> Volver a la comparación completa</button>}
    </section>
  );
}
