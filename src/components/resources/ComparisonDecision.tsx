import { useState } from "react";
import { ArrowRight } from "lucide-react";
import comparisons from "@/content/comparisons.json";
import { comparisonDecisions } from "@/content/comparisonDecisions";
import { comparisonExperience } from "@/content/comparisonExperience";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3Card } from "@/components/v3/ds/V3Surface";

type Guide = typeof comparisons[number];

export function ComparisonSnapshot({ guide }: { guide: Guide }) {
  const brief = comparisonDecisions[guide.brand];
  return <V3Card as="aside" variant="panel" flush aria-label="La diferencia principal">
    <p className="border-b border-v3-line px-5 py-4 text-sm font-semibold text-v3-soft sm:px-8">El trabajo que queda por resolver</p>
    <ol className="divide-y divide-v3-line px-5 sm:px-8">
      <li className="py-6"><span className="text-sm text-v3-muted">Lo que puedes conservar</span><p className="mt-1 text-lg font-medium leading-7">{brief.keep}</p></li>
      <li className="py-6"><span className="text-sm text-v3-muted">El trabajo pendiente</span><p className="mt-1 text-lg font-medium leading-7">{brief.manual}</p></li>
    </ol>
    <div className="border-t border-v3-line-strong bg-v3-wash px-5 py-6 sm:px-8 sm:py-8"><p className="text-sm font-semibold text-v3-accent">Dónde entra Ruka</p><p className="v3-h3 mt-2">{brief.outcome}</p><a href="#ruka-en-operacion" className="v3-text-link mt-3">Verlo en el producto <ArrowRight size={16} aria-hidden="true" /></a></div>
  </V3Card>;
}

export function ComparisonFit({ guide }: { guide: Guide }) {
  const [view, setView] = useState("ruka");
  const experience = comparisonExperience[guide.brand];
  const options = [
    { id: "ruka", label: "Automatizar con Ruka", heading: "Cuando el trabajo sigue siendo manual", copy: guide.rukaFit, summary: experience.ruka, href: "#ruka-en-operacion", action: "Ver el valor de Ruka" },
    { id: "alternative", label: `Evaluar ${guide.brand}`, heading: `Dónde mirar ${guide.brand}`, copy: guide.otherFit, summary: experience.alternative, href: "#fuentes", action: "Revisar sus fuentes oficiales" },
    { id: "together", label: "Conservar y conectar", heading: "No todo se resuelve cambiando de sistema", copy: guide.coexist, summary: "Primero identifica el trabajo pendiente. Después acuerda qué sistema lo recibe, con qué permisos y quién revisa las excepciones.", href: "/one", action: "Conocer Ruka One" },
  ];
  return <section id="encaje" className="mt-16 lg:mt-24" aria-labelledby="comparison-fit-title">
    <h2 id="comparison-fit-title" className="v3-h2 !max-w-[26ch]">{experience.distinction.title}</h2><p className="v3-body mt-5">{experience.distinction.text}</p>
    <fieldset className="mt-10"><legend className="v3-label">Explora la decisión que estás tomando</legend><div className="v3-seg !flex-col sm:!flex-row max-sm:!w-full">{options.map(option => <label key={option.id} data-state={view === option.id ? "active" : "inactive"} className="v3-seg__item relative has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-v3-accent"><input className="sr-only" type="radio" name="comparison-fit" value={option.id} checked={view === option.id} onChange={() => setView(option.id)} aria-controls={`fit-${option.id}`} />{option.label}</label>)}</div></fieldset>
    {options.map(option => <V3Card key={option.id} id={`fit-${option.id}`} hidden={view !== option.id} variant="panel" className="mt-4 lg:!p-10"><div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14"><div><h3 className="v3-h3">{option.heading}</h3><p className="mt-4 max-w-2xl leading-8 text-v3-soft">{option.copy}</p></div><div className="border-t border-v3-line pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"><p className="text-sm text-v3-muted">En una frase</p><p className="mt-2 text-lg font-medium leading-8">{option.summary}</p>{option.href.startsWith("/") ? <V3TextLink to={option.href} className="mt-4">{option.action}</V3TextLink> : <a href={option.href} className="v3-text-link mt-4">{option.action}<ArrowRight size={16} aria-hidden="true" /></a>}</div></div></V3Card>)}
  </section>;
}

export function ComparisonInspect({ guide }: { guide: Guide }) {
  const brief = comparisonDecisions[guide.brand];
  return <div><h3 className="v3-h3">Sigue una compra de principio a fin</h3><p className="mt-3 max-w-2xl text-[0.9375rem] leading-7 text-v3-soft">Tres puntos para revisar con un documento de tu operación. No es una prueba de {guide.brand} ni una integración confirmada.</p><ol className="mt-6 divide-y divide-v3-line border-y border-v3-line">{brief.inspect.map((text, i) => <li key={text} className="flex items-baseline gap-4 py-4"><span className="font-mono text-[13px] tabular-nums text-v3-accent">0{i + 1}</span><p className="font-medium leading-7">{text}</p></li>)}</ol></div>;
}
