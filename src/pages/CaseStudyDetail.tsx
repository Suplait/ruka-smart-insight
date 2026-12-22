import { useLocation, useParams } from "react-router-dom";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { CaseStudyCta, CaseStudyFeatures, CaseStudyMetricsBar, CaseStudyQuote, CaseStudyReadingBar, CaseStudyStorySection } from "@/components/case-studies/CaseStudyBlocks";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Prose } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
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
    <V3PageShell
      stickyAction={false}
      action={{ label: "Agendar 30 min", to: caseStudyLink(study.cta.destination, search) }}
      seo={
        <MarketingSeo path={path} title={study.metaTitle} description={study.metaDescription} name={study.clientName} parents={[{ path: caseStudiesPath, name: "Casos de éxito" }]} image={study.socialImage?.src} imageAlt={study.socialImage?.alt} primaryEntity={{
          "@type": "Article", "@id": `${canonical}#article`, headline: study.title,
          description: study.metaDescription, datePublished: study.datePublished, inLanguage: "es-CL",
          about: { "@type": "Organization", name: study.clientLegalName },
          mainEntityOfPage: { "@id": `${canonical}#webpage` },
          author: { "@id": organizationId },
          publisher: { "@id": organizationId },
        }} />
      }
    >
      <article className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={
              <V3Trail
                parents={[
                  { label: "Ruka", to: "/" },
                  { label: "Casos de éxito", to: caseStudyLink(caseStudiesPath, search) },
                ]}
                current={study.clientName}
              />
            }
            eyebrow={
              <span className="flex flex-wrap items-center gap-x-4 gap-y-3">
                {study.logoUrl && <span className="v3-tile"><img src={study.logoUrl} alt="" className="h-9 max-w-[9rem] object-contain" /></span>}
                <span>{study.industry} · {study.location}</span>
              </span>
            }
            title={study.title}
            lead={study.subtitle}
            aside={<CaseStudyMetricsBar metrics={study.heroMetrics} />}
          />
          <CaseStudyStorySection number="01" label="El desafío" title={study.challenge.headline}>
            <V3Prose className="md:!text-lg md:!leading-[1.7]">
              {study.challenge.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </V3Prose>
          </CaseStudyStorySection>
          <CaseStudyStorySection number="02" label="La solución" title={study.solution.headline}>
            <V3Prose className="md:!text-lg md:!leading-[1.7]">
              {study.solution.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </V3Prose>
            <CaseStudyFeatures items={study.solution.features} />
          </CaseStudyStorySection>
          <CaseStudyQuote testimonial={study.testimonial} />
          <CaseStudyStorySection number="03" label="Los resultados" title={study.results.headline}>
            <ul className="grid gap-4 text-base lg:grid-cols-3 lg:gap-6">
              {study.results.items.map((item) => (
                <V3Card as="li" key={item.title} className="leading-7 !text-v3-soft md:!p-6">
                  <strong className="mb-2 block text-lg font-semibold leading-snug text-v3-fg">{item.title}</strong>
                  {item.detail}
                </V3Card>
              ))}
            </ul>
          </CaseStudyStorySection>
          <nav aria-labelledby="case-related" className="border-t border-v3-line py-12">
            <h2 id="case-related" className="v3-h3">Los procesos de este caso</h2>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1">
              {study.related.map((item) => <li key={item.href}><V3TextLink to={caseStudyLink(item.href, search)}>{item.label}</V3TextLink></li>)}
            </ul>
          </nav>
          <CaseStudyReadingBar cta={study.cta} />
          <CaseStudyCta cta={study.cta} />
        </div>
      </article>
    </V3PageShell>
  );
}
