import type { ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { caseStudyLink } from "@/content/caseStudies/links";
import type { CaseStudy, CaseStudyMetric } from "@/content/caseStudies/types";

export const caseFocus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4";
export const caseLabel = "text-xs font-semibold uppercase tracking-[0.18em] text-[#4855b8] [html[data-theme=dark]_&]:text-[#aebaff]";
export const caseShell = "min-h-screen bg-[#f7f8fc] text-[#171827] [html[data-theme=dark]_&]:bg-[#131521] [html[data-theme=dark]_&]:text-[#f2f3fa]";
export const caseMuted = "text-[#565e72] [html[data-theme=dark]_&]:text-[#bcc4d9]";
export const caseBorder = "border-[#dce2ef] [html[data-theme=dark]_&]:border-[#383e53]";

export function CaseStudyMetricsBar({ metrics }: { metrics: readonly CaseStudyMetric[] }) {
  return (
    <dl className={`grid overflow-hidden rounded-2xl border ${caseBorder} bg-white [html[data-theme=dark]_&]:bg-[#1b1e2c] sm:grid-cols-3`}>
      {metrics.map(({ value, label, description }) => (
        <div key={label} className={`border-b p-5 last:border-b-0 sm:border-b-0 sm:border-r sm:p-7 sm:last:border-r-0 ${caseBorder}`}>
          <dt className="text-sm font-semibold">{label}</dt>
          <dd className="mt-1 break-words text-4xl font-semibold tabular-nums tracking-tight text-[#4855b8] [html[data-theme=dark]_&]:text-[#aebaff] sm:text-5xl">{value}</dd>
          <dd className={`mt-2 text-sm leading-6 ${caseMuted}`}>{description}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseStudyStorySection({ number, label, title, children }: { number: string; label: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`case-${number}`} className={`grid gap-5 border-t py-10 sm:py-14 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-8 ${caseBorder}`}>
      <p className={caseLabel}><span className="mr-2 tabular-nums" aria-hidden="true">{number} /</span>{label}</p>
      <div className="min-w-0 max-w-3xl">
        <h2 id={`case-${number}`} className="text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h2>
        <div className={`mt-5 space-y-4 text-base leading-7 sm:text-lg sm:leading-8 ${caseMuted}`}>{children}</div>
      </div>
    </section>
  );
}

export function CaseStudyFeatures({ items }: { items: readonly string[] }) {
  return <ul className="flex flex-wrap gap-2 pt-2">{items.map((item) =>
    <li key={item} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm ${caseBorder}`}><Check aria-hidden="true" size={14} />{item}</li>)}</ul>;
}

export function CaseStudyQuote({ testimonial }: { testimonial: CaseStudy["testimonial"] }) {
  const initials = testimonial.authorName.split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return (
    <figure className="my-4 rounded-2xl bg-[#171827] p-6 text-white sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#aebaff]">En palabras del equipo</p>
      <blockquote className="mt-5 max-w-3xl text-pretty text-2xl font-medium leading-snug tracking-tight sm:text-4xl">
        <p>“{testimonial.quote}”</p>
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        {testimonial.avatarUrl ? <img src={testimonial.avatarUrl} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-full object-cover" /> :
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#333959] text-sm font-semibold text-[#e1e6ff]">{initials}</span>}
        <span><span className="block text-sm font-semibold">{testimonial.authorName}</span><span className="block text-sm leading-5 text-[#bfc6db]">{testimonial.authorRole}</span></span>
      </figcaption>
    </figure>
  );
}

export function CaseStudyCta({ cta, compact = false }: { cta: CaseStudy["cta"]; compact?: boolean }) {
  const { search } = useLocation();
  const link = <Link to={caseStudyLink(cta.destination, search)} className={`inline-flex min-h-11 scroll-mb-24 shrink-0 items-center justify-center gap-2 rounded-full bg-[#424fc4] px-5 py-2.5 text-center text-sm font-semibold text-white motion-safe:transition-[background-color,transform] motion-safe:duration-150 motion-safe:active:scale-[0.98] hover:bg-[#303a9e] ${caseFocus}`}>
    {cta.buttonText}<ArrowRight size={16} aria-hidden="true" />
  </Link>;

  return compact ? link : (
    <section aria-labelledby="case-cta" className={`rounded-2xl border bg-white p-6 [html[data-theme=dark]_&]:bg-[#1b1e2c] sm:p-10 ${caseBorder}`}>
      <p className={caseLabel}>Tu operación</p>
      <h2 id="case-cta" className="mt-3 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{cta.headline}</h2>
      <p className={`mb-6 mt-3 max-w-xl leading-7 ${caseMuted}`}>Cuéntanos cómo trabajas hoy. En la demo vemos qué parte de tu proceso puedes ordenar con Ruka.</p>
      {link}
    </section>
  );
}
