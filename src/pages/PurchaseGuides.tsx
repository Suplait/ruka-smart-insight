import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { ResourceLayout } from "@/components/resources/ResourceLayout";
import { GuideNavigation } from "@/components/resources/GuideNavigation";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Prose } from "@/components/v3/ds/V3Reading";
import { V3Callout, V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import guides from "@/content/purchaseGuides.json";
import { blogAuthor, blogAuthorSchema } from "@/content/blog/author";

export const purchaseGuidesPath = "/guias/compras";
export const purchaseGuidesTitle = "Guías de compras, documentos y revisión SII | Ruka";
export const purchaseGuidesHeading = "Una compra. Varias decisiones que conviene separar.";
export const purchaseGuidesDescription = "Guías prácticas para distinguir recepción, revisión interna, documentos y estados del SII. Con ejemplos y fuentes oficiales para seguir revisando.";
type Guide = typeof guides[number];
const categories = [...new Set(guides.map(guide => guide.category))];
const dateLabel = (date: string) => new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

export function PurchaseGuidesIndex() {
  return <ResourceLayout catalog path={purchaseGuidesPath} primaryEntity={{ "@type": "ItemList", "@id": `https://www.ruka.ai${purchaseGuidesPath}#lista`, itemListElement: guides.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.title, url: `https://www.ruka.ai${purchaseGuidesPath}/${item.slug}` })) }} title={purchaseGuidesTitle} heading={purchaseGuidesHeading} description={purchaseGuidesDescription} eyebrow="Guías de compras">
    <nav aria-label="Temas de compras" className="flex flex-wrap gap-x-7 border-y border-v3-line py-2 text-sm">{categories.map((category, index) => <a key={category} href={`#tema-${index}`} className="v3-text-link">{category}</a>)}</nav>
    {categories.map((category, index) => <section key={category} id={`tema-${index}`} className={`grid gap-6 py-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16 lg:py-14 ${index ? "border-t border-v3-line" : ""}`}>
      <h2 className="v3-h3">{category}</h2>
      <div className="grid gap-4">{guides.filter(guide => guide.category === category).map(guide => <V3Card as="article" key={guide.slug}>
        <h3 className="max-w-3xl text-balance text-xl font-semibold leading-snug tracking-tight"><Link to={`${purchaseGuidesPath}/${guide.slug}`} className="rounded-v3-sm hover:text-v3-accent">{guide.title}</Link></h3>
        <p className="mt-3 max-w-2xl text-[0.9375rem] leading-7 text-v3-soft">{guide.description}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6"><V3TextLink to={`${purchaseGuidesPath}/${guide.slug}`}>Leer guía<span className="sr-only">: {guide.title}</span></V3TextLink><span className="v3-small text-v3-muted">{guide.sources.length} fuentes para consultar</span></div>
      </V3Card>)}</div>
    </section>)}
  </ResourceLayout>;
}

export default function PurchaseGuide({ guide: supplied }: { guide?: Guide }) {
  const { slug } = useParams();
  const guide = supplied ?? guides.find(item => item.slug === slug);
  if (!guide) return <NotFound />;
  const path = `${purchaseGuidesPath}/${guide.slug}`;
  const url = `https://www.ruka.ai${path}`;
  const article = {
    "@type": "Article", "@id": `${url}#article`, headline: guide.title, description: guide.description,
    inLanguage: "es-CL", datePublished: guide.reviewedAt, dateModified: guide.reviewedAt,
    author: blogAuthorSchema,
    publisher: { "@id": "https://www.ruka.ai/#organization" }, mainEntityOfPage: { "@id": `${url}#webpage` },
    citation: guide.sources.map(source => source.url),
  };
  const navigation = [...guide.sections.map(section => ({ id: section.id, title: section.title })), { id: "fuentes", title: "Fuentes y alcance" }];
  // Circular order: every guide receives links from the others.
  const position = guides.findIndex(item => item.slug === guide.slug);
  const following = guides.map((_, index) => guides[(position + index + 1) % guides.length]).filter(item => item.slug !== guide.slug);
  const relatedGuides = [...following.filter(item => item.category === guide.category), ...following.filter(item => item.category !== guide.category)].slice(0, 3);

  return <V3PageShell stickyAction={false} seo={<MarketingSeo path={path} title={guide.metaTitle} description={guide.description} name={guide.title} primaryEntity={article} />}>
    <div id="contenido" className="v3-page">
      <div className="v3-container">
        <V3PageHead
          size="compact"
          trail={<V3Trail parents={[{ label: "Ruka", to: "/" }, { label: "Guías de compras", to: purchaseGuidesPath }]} current={guide.category} />}
          title={guide.title}
        >
          <p className="v3-small mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-v3-muted"><a href={blogAuthor.url} rel="author" className="inline-flex min-h-11 items-center text-v3-soft underline decoration-v3-control underline-offset-4 hover:text-v3-fg">Camilo Silva · CEO y Founder de Ruka</a><span>Revisado el <time dateTime={guide.reviewedAt}>{dateLabel(guide.reviewedAt)}</time></span></p>
        </V3PageHead>
        <div className="grid gap-10 border-t border-v3-line pt-8 lg:grid-cols-[260px_minmax(0,760px)] lg:gap-20 lg:pt-12">
          <GuideNavigation items={navigation} />
          <article className="min-w-0">
            <V3Callout title="La respuesta corta" className="sm:!p-8">
              <p className="text-base leading-7 text-v3-fg sm:text-lg sm:leading-8">{guide.answer}</p>
              <a href="#fuentes" className="v3-text-link mt-3">Consultar fuentes y alcance <ArrowRight size={16} aria-hidden="true" /></a>
            </V3Callout>
            {guide.sections.map(section => <V3Prose as="section" key={section.id} id={section.id} className="mt-12"><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</V3Prose>)}
            <section id="fuentes" className="mt-12 border-t border-v3-line pt-10">
              <V3Prose><h2>Fuentes y alcance</h2><p>Contrastado con las fuentes enlazadas el {dateLabel(guide.reviewedAt)}. Los ejemplos son ilustrativos. Esta guía orienta la revisión del proceso; no determina el tratamiento tributario de una operación particular ni ejecuta trámites ante el SII.</p></V3Prose>
              <ul className="mt-6 divide-y divide-v3-line border-y border-v3-line">{guide.sources.map(source => <li key={source.url} className="py-2"><a href={source.url} target="_blank" rel="noopener noreferrer" className="v3-text-link">{source.title}<ArrowUpRight size={15} className="shrink-0" aria-hidden="true" /><span className="sr-only"> (abre otra pestaña)</span></a>{"updatedAt" in source && source.updatedAt && <p className="v3-small pb-2 text-v3-muted">Fecha de la fuente: {dateLabel(source.updatedAt)}</p>}</li>)}</ul>
            </section>
            <V3TextLink to={guide.related.href} className="mt-6">{guide.related.label}</V3TextLink>
            <ResourceNextStep path={path} />
            <nav aria-labelledby="guias-relacionadas" className="mt-12 border-t border-v3-line pt-8">
              <h2 id="guias-relacionadas" className="v3-h3">Guías relacionadas</h2>
              <ul className="mt-4 grid gap-3 sm:gap-1">
                {relatedGuides.map(item => <li key={item.slug}><V3TextLink to={`${purchaseGuidesPath}/${item.slug}`}>{item.title}</V3TextLink></li>)}
                {guide.slug === "xml-pdf-documento-compra" && <li><V3TextLink to="/herramientas/consultar-correo-intercambio-sii">Consultar el correo de intercambio SII para recibir el XML</V3TextLink></li>}
              </ul>
              <V3TextLink to={purchaseGuidesPath} className="mt-4">Ver las demás guías</V3TextLink>
            </nav>
          </article>
        </div>
      </div>
    </div>
  </V3PageShell>;
}
