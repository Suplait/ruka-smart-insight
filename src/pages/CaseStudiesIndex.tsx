import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { caseBorder, caseFocus, caseMuted, caseShell } from "@/components/case-studies/CaseStudyBlocks";
import { caseStudies, caseStudiesDescription, caseStudiesPath, caseStudiesTitle, caseStudyPath } from "@/content/caseStudies/studies";
import { caseStudyLink } from "@/content/caseStudies/links";

export default function CaseStudiesIndex() {
  const { search } = useLocation();
  const canonical = `https://www.ruka.ai${caseStudiesPath}`;
  return (
    <div className={caseShell}>
      <MarketingSeo path={caseStudiesPath} title={caseStudiesTitle} description={caseStudiesDescription} name="Casos de éxito" primaryEntity={{
        "@type": "ItemList", "@id": `${canonical}#casos`,
        itemListElement: caseStudies.map((study, index) => ({
          "@type": "ListItem", position: index + 1, name: study.title, url: `https://www.ruka.ai${caseStudyPath(study.slug)}`,
        })),
      }} />
      <Navbar primaryAction={{ label: "Agendar 30 min", path: caseStudyLink("/register", search) }} />
      <main id="main-content">
        <header className={`border-b px-5 pb-12 pt-28 sm:px-8 sm:pb-16 sm:pt-36 ${caseBorder}`}>
          <div className="mx-auto max-w-[76rem]">
            <h1 className="text-[clamp(2.75rem,7vw,6.5rem)] font-semibold leading-[0.96] tracking-[-0.04em]">Casos de éxito</h1>
            <p className={`mt-5 max-w-2xl text-pretty text-base leading-7 sm:text-xl sm:leading-8 ${caseMuted}`}>Cómo equipos como el tuyo ordenan las compras, conocen sus costos y toman decisiones con Ruka.</p>
          </div>
        </header>
        <section aria-labelledby="case-list" className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
          <h2 id="case-list" className="mb-5 text-xl font-semibold tracking-tight sm:text-2xl">Explora las historias</h2>
          {caseStudies.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {caseStudies.map((study) => (
                <li key={study.slug} className={caseStudies.length === 1 ? "sm:col-span-2 lg:col-span-3" : undefined}>
                  <Link to={caseStudyLink(caseStudyPath(study.slug), search)} className={`group grid h-full gap-5 overflow-hidden rounded-2xl border bg-white p-5 motion-safe:transition-[border-color,transform] motion-safe:duration-200 motion-safe:ease-out hover:border-primary/60 motion-safe:hover:-translate-y-0.5 [html[data-theme=dark]_&]:bg-[#1b1e2c] sm:p-8 ${caseStudies.length === 1 ? "lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-x-12" : "grid-rows-[1fr_auto]"} ${caseBorder} ${caseFocus}`}>
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        {study.logoUrl && <img src={study.logoUrl} alt="" className="h-8 max-w-[8rem] object-contain" />}
                        <span className="rounded-full bg-[#edf0ff] px-3 py-1 text-xs font-semibold text-[#404caa] [html[data-theme=dark]_&]:bg-[#2a3152] [html[data-theme=dark]_&]:text-[#d5ddff]">{study.industry}</span>
                      </div>
                      <h3 className="mt-4 max-w-[28ch] text-pretty text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{study.title}</h3>
                      <p className={`mt-3 max-w-xl text-base leading-7 ${caseMuted}`}>{study.subtitle}</p>
                      <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#404caa] [html[data-theme=dark]_&]:text-[#d5ddff]">
                        Leer el caso <ArrowRight size={16} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                      </span>
                    </div>
                    <ul aria-label="Impacto del caso" className={`grid grid-cols-3 content-center gap-x-3 gap-y-4 rounded-xl bg-[#f0f2ff] px-3 py-4 [html[data-theme=dark]_&]:bg-[#262d49] sm:px-4 ${caseStudies.length === 1 ? "lg:gap-x-5 lg:px-6" : ""}`}>
                      {study.heroMetrics.map((metric) => <li key={metric.label} className="min-w-0 break-words text-xs sm:text-sm"><span className="mb-1 block text-3xl font-semibold tabular-nums text-[#4855b8] [html[data-theme=dark]_&]:text-[#aebaff]">{metric.value}</span>{metric.label}</li>)}
                    </ul>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className={caseMuted}>Todavía no hay casos publicados.</p>}
        </section>
      </main>
      <Footer />
    </div>
  );
}
