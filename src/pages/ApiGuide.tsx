import { ArrowUpRight, Download } from "lucide-react";
import { useParams } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { GuideNavigation } from "@/components/resources/GuideNavigation";
import { CodeExample } from "@/components/resources/CodeExample";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Prose } from "@/components/v3/ds/V3Reading";
import { V3Callout, V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import guides from "@/content/apiGuides.json";
import { blogAuthor } from "@/content/blog/author";

type Guide = typeof guides[number];
export const apiGuidePath = "/desarrolladores/guias";
export const apiReviewDate = "2026-10-26";

export default function ApiGuide({ guide: supplied }: { guide?: Guide }) {
  const { slug } = useParams();
  const guide = supplied ?? guides.find(item => item.slug === slug);
  if (!guide) return <NotFound />;
  const path = `${apiGuidePath}/${guide.slug}`;
  const url = `https://www.ruka.ai${path}`;
  const reference = `https://api.rukafactura.cl/api_docs#${guide.reference}`;
  return <V3PageShell stickyAction={false} seo={<MarketingSeo path={path} title={guide.metaTitle} description={guide.description} name={guide.title} primaryEntity={{ "@type": "TechArticle", "@id": `${url}#article`, headline: guide.title, description: guide.description, inLanguage: "es-CL", datePublished: apiReviewDate, dateModified: apiReviewDate, author: { "@type": "Person", name: blogAuthor.name, url: blogAuthor.url, jobTitle: "CEO y Founder de Ruka" }, publisher: { "@id": "https://www.ruka.ai/#organization" }, mainEntityOfPage: { "@id": `${url}#webpage` }, citation: reference }} />}>
    <div id="contenido" className="v3-page">
      <div className="v3-container">
        <V3PageHead
          size="compact"
          trail={<V3Trail parents={[{ label: "Ruka", to: "/" }, { label: "API de Ruka", to: "/desarrolladores" }]} current="Guía de integración" />}
          title={guide.title}
          lead={guide.description}
        >
          <p className="v3-small mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-v3-muted"><a href={blogAuthor.url} rel="author" className="inline-flex min-h-11 items-center text-v3-soft underline decoration-v3-control underline-offset-4 hover:text-v3-fg">Camilo Silva · CEO y Founder de Ruka</a><span>Revisado el <time dateTime={apiReviewDate}>26 de octubre de 2026</time></span></p>
        </V3PageHead>
        <div className="grid gap-10 border-t border-v3-line pt-8 lg:grid-cols-[260px_minmax(0,760px)] lg:gap-20 lg:pt-12">
          <GuideNavigation items={[...guide.sections.map((section, index) => ({ id: `paso-${index + 1}`, title: section.title })), { id: "comprobar", title: "Antes de conectar producción" }]} />
          <article className="min-w-0">
            <V3Callout><h2 className="v3-h3">Qué vas a construir</h2><p className="mt-3 text-base leading-7">{guide.result}</p></V3Callout>
            <V3Prose as="section" className="mt-10"><h2>Antes de empezar</h2><ul>{guide.prerequisites.map(item => <li key={item}>{item}</li>)}</ul></V3Prose>
            {guide.sections.map((section, index) => <section id={`paso-${index + 1}`} key={section.title} className="mt-10 border-t border-v3-line pt-10">
              <V3Prose><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</V3Prose>
              {section.code && <div className="mt-6"><CodeExample code={section.code} label={section.title} /></div>}
            </section>)}
            <V3Prose as="section" id="comprobar" className="mt-10 border-t border-v3-line pt-10"><h2>Antes de conectar producción</h2><ul>{guide.checks.map(item => <li key={item}>{item}</li>)}</ul></V3Prose>
            <V3Card as="section" variant="panel" className="mt-12">
              <h2 className="v3-h3">Ejemplo para tu servidor</h2>
              <p className="mt-3 leading-7 text-v3-soft">Archivo JavaScript legible, para Node.js 22 o superior. No incluye claves, no se ejecuta al descargarlo y no reemplaza la persistencia ni los controles de tu integración.</p>
              <a href={`/api/examples/${guide.download}`} download className="v3-btn v3-btn--ghost mt-6"><Download size={18} aria-hidden="true" /> Descargar ejemplo .mjs</a>
            </V3Card>
            <section className="mt-12">
              <h2 className="v3-h3">Contrato y mantenimiento</h2>
              <p className="mt-3 leading-7 text-v3-soft">La guía acompaña el contrato publicado en la fecha indicada. Antes de integrar, revisa permisos, filtros y respuestas vigentes en la referencia. Trabaja primero con datos de prueba autorizados.</p>
              <a href={reference} className="v3-text-link mt-3">Ver referencia de esta operación <ArrowUpRight size={17} aria-hidden="true" /></a>
            </section>
            <nav aria-label="Otras guías de API" className="mt-10 border-t border-v3-line pt-8">
              <h2 className="v3-h3">Sigue construyendo</h2>
              <ul className="mt-3">{guides.filter(item => item.slug !== guide.slug).map(item => <li key={item.slug}><V3TextLink to={`${apiGuidePath}/${item.slug}`}>{item.title}</V3TextLink></li>)}</ul>
            </nav>
            <ResourceNextStep path={path} />
          </article>
        </div>
      </div>
    </div>
  </V3PageShell>;
}
