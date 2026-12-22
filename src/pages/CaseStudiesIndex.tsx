import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Badge } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { caseStudies, caseStudiesDescription, caseStudiesPath, caseStudiesTitle, caseStudyPath } from "@/content/caseStudies/studies";
import { caseStudyLink } from "@/content/caseStudies/links";

export default function CaseStudiesIndex() {
  const { search } = useLocation();
  const singleStudy = caseStudies.length === 1;
  const canonical = `https://www.ruka.ai${caseStudiesPath}`;
  return (
    <V3PageShell
      stickyAction={false}
      action={{ label: "Agendar 30 min", to: caseStudyLink("/register", search) }}
      seo={
        <MarketingSeo path={caseStudiesPath} title={caseStudiesTitle} description={caseStudiesDescription} name="Casos de éxito" primaryEntity={{
          "@type": "ItemList", "@id": `${canonical}#casos`,
          itemListElement: caseStudies.map((study, index) => ({
            "@type": "ListItem", position: index + 1, name: study.title, url: `https://www.ruka.ai${caseStudyPath(study.slug)}`,
          })),
        }} />
      }
    >
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Casos de éxito" />}
            title="Casos de éxito"
            lead="Cómo equipos como el tuyo ordenan las compras, conocen sus costos y toman decisiones con Ruka."
          />
          <section aria-labelledby="case-list">
            <h2 id="case-list" className="v3-h3 mb-6">Explora las historias</h2>
            {caseStudies.length ? (
              <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
                {caseStudies.map((study) => (
                  <li key={study.slug} className={singleStudy ? "md:col-span-2" : undefined}>
                    <Link to={caseStudyLink(caseStudyPath(study.slug), search)} aria-labelledby={`case-title-${study.slug}`} className="v3-card v3-card--link !flex h-full flex-col lg:!p-10">
                      <div className="flex flex-wrap items-center gap-3">
                        {study.logoUrl && <span className="v3-tile"><img src={study.logoUrl} alt="" className="h-8 max-w-[8rem] object-contain" /></span>}
                        <V3Badge>{study.industry}</V3Badge>
                      </div>
                      <h3 id={`case-title-${study.slug}`} className="v3-h2 mt-6 !text-[clamp(1.625rem,2.6vw,2.25rem)]">{study.title}</h3>
                      <p className="v3-body mb-8 mt-4">{study.subtitle}</p>
                      <ul aria-label="Impacto del caso" className="mt-auto grid gap-x-5 gap-y-4 border-t border-v3-line pt-6 min-[440px]:grid-cols-3">
                        {study.heroMetrics.map((metric) => (
                          <li key={metric.label} className="grid min-w-0 grid-cols-[4.5rem_1fr] items-baseline gap-x-3 min-[440px]:grid-cols-1 min-[440px]:content-start min-[440px]:gap-y-2">
                            <span className="text-[2.25rem] font-semibold leading-none tracking-tight tabular-nums text-v3-accent">{metric.value}</span>
                            <span className="text-sm leading-snug text-v3-soft">{metric.label}</span>
                          </li>
                        ))}
                      </ul>
                      <span className="v3-text-link mt-6">Leer el caso <ArrowRight size={16} aria-hidden="true" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="v3-body">Todavía no hay casos publicados.</p>}
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}
