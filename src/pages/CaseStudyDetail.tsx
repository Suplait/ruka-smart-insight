import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { CaseStudyCta, CaseStudyFeatures, CaseStudyMetricsBar, CaseStudyQuote, CaseStudyStorySection, caseBorder, caseFocus, caseLabel, caseMuted, caseShell } from "@/components/case-studies/CaseStudyBlocks";
import { caseStudiesPath, caseStudyPath, getCaseStudy } from "@/content/caseStudies/studies";
import { caseStudyLink } from "@/content/caseStudies/links";
import type { CaseStudy } from "@/content/caseStudies/types";
import { organizationId } from "@/utils/structuredData";
import NotFound from "./NotFound";

export default function CaseStudyDetail({ study: prerendered }: { study?: CaseStudy }) {
  const { slug } = useParams();
  const { search } = useLocation();
  const study = prerendered ?? getCaseStudy(slug);
  if (!study) return <NotFound />;

  const path = caseStudyPath(study.slug);
  const canonical = `https://www.ruka.ai${path}`;
  return (
    <div className={caseShell}>
      <MarketingSeo path={path} title={study.metaTitle} description={study.metaDescription} name={study.clientName} parents={[{ path: caseStudiesPath, name: "Casos de éxito" }]} image={study.socialImage?.src} imageAlt={study.socialImage?.alt} primaryEntity={{
        "@type": "Article", "@id": `${canonical}#article`, headline: study.title,
        description: study.metaDescription, datePublished: study.datePublished, inLanguage: "es-CL",
        about: { "@type": "Organization", name: study.clientLegalName },
        mainEntityOfPage: { "@id": `${canonical}#webpage` },
        publisher: { "@id": organizationId },
      }} />
      <Navbar primaryAction={{ label: "Agendar 30 min", path: caseStudyLink(study.cta.destination, search) }} />
      <main id="main-content">
        <article className="mx-auto max-w-7xl px-5 pb-12 pt-24 sm:px-8 sm:pb-16 sm:pt-32">
          <header className="pb-8 sm:pb-10">
            <Link to={caseStudyLink(caseStudiesPath, search)} className={`inline-flex min-h-11 scroll-mb-24 items-center gap-2 rounded-sm text-sm font-semibold hover:underline ${caseFocus}`}>
              <ArrowLeft size={16} aria-hidden="true" /> Casos de éxito
            </Link>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-10">
              {study.logoUrl && <img src={study.logoUrl} alt="" className="h-9 max-w-[9rem] object-contain" />}
              <p className={caseLabel}>{study.clientName}</p>
              <p className={`text-sm ${caseMuted}`}>{study.industry} · {study.location}</p>
            </div>
            <h1 className="mt-4 max-w-[21ch] text-balance text-[clamp(2.35rem,5.7vw,5.25rem)] font-semibold leading-[0.99] tracking-[-0.04em]">{study.title}</h1>
            <p className={`mt-5 max-w-2xl text-pretty text-base leading-7 sm:text-xl sm:leading-8 ${caseMuted}`}>{study.subtitle}</p>
          </header>
          <div className="mb-10 sm:mb-16"><CaseStudyMetricsBar metrics={study.heroMetrics} /></div>
          <CaseStudyStorySection number="01" label="El desafío" title={study.challenge.headline}>
            {study.challenge.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </CaseStudyStorySection>
          <CaseStudyStorySection number="02" label="La solución" title={study.solution.headline}>
            {study.solution.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <CaseStudyFeatures items={study.solution.features} />
          </CaseStudyStorySection>
          <CaseStudyQuote testimonial={study.testimonial} />
          <div className="mt-10 sm:mt-16">
            <CaseStudyStorySection number="03" label="Los resultados" title={study.results.headline}>
              <ul className="grid gap-4">
                {study.results.items.map((item) => <li key={item.title}><strong className="block font-semibold text-[#171827] [html[data-theme=dark]_&]:text-[#f2f3fa]">{item.title}</strong>{item.detail}</li>)}
              </ul>
            </CaseStudyStorySection>
          </div>
          <CaseStudyCta cta={study.cta} />
        </article>
        <aside aria-label="Demo de Ruka" className={`fixed inset-x-0 bottom-0 z-20 border-t bg-[#f7f8fc] px-5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] [html[data-theme=dark]_&]:bg-[#131521] sm:px-8 ${caseBorder}`}>
          <div className="mx-auto flex max-w-[76rem] items-center justify-center gap-4 sm:justify-between">
            <p className="hidden text-sm font-semibold sm:block">{study.cta.headline}</p>
            <CaseStudyCta cta={study.cta} compact />
          </div>
        </aside>
      </main>
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] [&_a]:scroll-mb-24"><Footer /></div>
    </div>
  );
}
