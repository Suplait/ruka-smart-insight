import { useEffect, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { useLocation } from "react-router-dom";
import { V3ButtonLink } from "@/components/v3/ds/V3Actions";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { caseStudyLink } from "@/content/caseStudies/links";
import type { CaseStudy, CaseStudyMetric } from "@/content/caseStudies/types";
import { cn } from "@/lib/utils";

/** The figures of the case, one under the other beside the title. */
export function CaseStudyMetricsBar({ metrics }: { metrics: readonly CaseStudyMetric[] }) {
  return (
    <V3Card variant="panel" flush>
      <dl className="divide-y divide-v3-line">
        {metrics.map(({ value, label, description }) => (
          <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 p-5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6 sm:p-7">
            <dt className="col-start-2 row-start-1 font-semibold text-v3-fg">{label}</dt>
            <dd className="v3-figure col-start-1 row-span-2 row-start-1 self-center !text-v3-accent">{value}</dd>
            <dd className="col-start-2 row-start-2 mt-1 text-[0.9375rem] leading-6 text-v3-soft">{description}</dd>
          </div>
        ))}
      </dl>
    </V3Card>
  );
}

export function CaseStudyStorySection({ number, label, title, children }: { number: string; label: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`case-${number}`} className="grid gap-4 border-t border-v3-line py-12 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
      <p className="text-sm font-semibold text-v3-accent md:pt-2"><span className="mr-2 tabular-nums text-v3-muted" aria-hidden="true">{number} /</span>{label}</p>
      <div className="min-w-0">
        <h2 id={`case-${number}`} className="v3-h2">{title}</h2>
        <div className="mt-6 text-v3-soft md:text-lg">{children}</div>
      </div>
    </section>
  );
}

export function CaseStudyFeatures({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-8 flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="v3-badge !min-h-9 !px-4 !text-sm"><Check aria-hidden="true" size={16} />{item}</li>
      ))}
    </ul>
  );
}

export function CaseStudyQuote({ testimonial }: { testimonial: CaseStudy["testimonial"] }) {
  const initials = testimonial.authorName.split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return (
    <figure className="v3-card mb-12 sm:!p-10 lg:mb-20 lg:!p-16">
      <p className="v3-page-head__eyebrow">En palabras del equipo</p>
      <blockquote className="mt-5 max-w-[36ch] text-pretty text-[clamp(1.5rem,2.8vw,2.5rem)] font-medium leading-snug tracking-tight text-v3-fg">
        <p>“{testimonial.quote}”</p>
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-4">
        {testimonial.avatarUrl ? <img src={testimonial.avatarUrl} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-full object-cover" /> :
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-v3-wash font-semibold text-v3-accent">{initials}</span>}
        <span><span className="block font-semibold text-v3-fg">{testimonial.authorName}</span><span className="block text-sm leading-5 text-v3-muted">{testimonial.authorRole}</span></span>
      </figcaption>
    </figure>
  );
}

export function CaseStudyCta({ cta, compact = false }: { cta: CaseStudy["cta"]; compact?: boolean }) {
  const { search } = useLocation();
  const to = caseStudyLink(cta.destination, search);
  if (compact) return <V3ButtonLink to={to} size="sm" className="!min-h-11 max-sm:w-full">{cta.buttonText}</V3ButtonLink>;

  return (
    <section aria-labelledby="case-cta" className="v3-next !mt-8">
      <p className="v3-page-head__eyebrow">Tu operación</p>
      <h2 id="case-cta" className="v3-h2">{cta.headline}</h2>
      <p className="v3-body mb-7 mt-4">Cuéntanos cómo trabajas hoy. En la demo vemos qué parte de tu proceso puedes ordenar con Ruka.</p>
      <V3ButtonLink to={to}>{cta.buttonText}</V3ButtonLink>
    </section>
  );
}

/**
 * The action that stays at hand while the case is read. It is sticky inside the story, so it never covers the
 * footer, and it steps aside when the closing panel, with the same action, comes into view.
 */
export function CaseStudyReadingBar({ cta }: { cta: CaseStudy["cta"] }) {
  const [resting, setResting] = useState(false);

  useEffect(() => {
    const closing = document.getElementById("case-cta");
    if (!closing || typeof window.IntersectionObserver !== "function") return;
    // The margin above makes everything already passed count as in view: a jump from the end back to the top is noticed.
    const observer = new IntersectionObserver((entries) => setResting(entries[entries.length - 1].isIntersecting), { rootMargin: "100000px 0px 0px 0px" });
    observer.observe(closing);
    return () => observer.disconnect();
  }, []);

  return (
    <aside
      aria-label="Demo de Ruka"
      className={cn(
        "sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 rounded-v3-lg border border-v3-line-strong bg-v3-raise p-2 motion-safe:transition-[opacity,visibility] motion-safe:duration-200 sm:py-3 sm:pl-6 sm:pr-3",
        resting && "invisible opacity-0",
      )}
    >
      <div className="flex items-center justify-center gap-6 sm:justify-between">
        <p className="hidden font-semibold text-v3-fg sm:block">{cta.headline}</p>
        <CaseStudyCta cta={cta} compact />
      </div>
    </aside>
  );
}
