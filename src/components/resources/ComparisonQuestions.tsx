import { useState } from "react";
import { ArrowUp } from "lucide-react";
import comparisons from "@/content/comparisons.json";

type Guide = typeof comparisons[number];

export function ComparisonQuestions({ guide }: { guide: Guide }) {
  const [open, setOpen] = useState<number[]>([]);
  return <section id="preguntas" className="v3-block grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16" aria-labelledby="comparison-questions-title">
    <div><h2 id="comparison-questions-title" className="v3-h2">Preguntas sobre Ruka y {guide.brand}</h2><p className="v3-body mt-5">Alcance, convivencia y decisión de compra.</p><button type="button" onClick={() => setOpen(open.length === guide.faqs.length ? [] : guide.faqs.map((_, i) => i))} className="v3-text-link mt-4">{open.length === guide.faqs.length ? "Cerrar respuestas" : "Ver todas las respuestas"}</button></div>
    <div><div className="v3-disclosures">{guide.faqs.map((faq, i) => <details key={faq.question} id={`pregunta-${i + 1}`} open={open.includes(i)} onToggle={event => { const expanded = event.currentTarget.open; setOpen(current => expanded ? current.includes(i) ? current : [...current, i] : current.includes(i) ? current.filter(value => value !== i) : current); }} className="v3-disclosure"><summary>{faq.question}</summary><div className="v3-disclosure__body"><p>{faq.answer}</p><a href="#fuentes" className="v3-text-link mt-2 text-sm">Fuentes y alcance de la comparación</a></div></details>)}</div>
    <a href="#contenido" className="v3-text-link mt-4 text-sm !text-v3-soft"><ArrowUp size={16} aria-hidden="true" />Volver al resumen</a></div>
  </section>;
}
