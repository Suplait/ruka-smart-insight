import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Search, X, ZoomIn } from "lucide-react";
import { useParams } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { ResourceLayout } from "@/components/resources/ResourceLayout";
import { GuideNavigation } from "@/components/resources/GuideNavigation";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Callout, V3Card, V3CardLink } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { blogAuthor, blogAuthorSchema } from "@/content/blog/author";
import guides from "@/content/helpGuides.json";
import { searchHelp } from "@/utils/helpSearch";

export const helpPath = "/ayuda";
export const helpTitle = "Ayuda de Ruka: compras, recepción, pagos y facturación | Ruka";
export const helpDescription = "Guías paso a paso para revisar compras, homologar insumos, registrar recepción, preparar nóminas y comenzar con RukaFactura. Con requisitos y soluciones a errores.";
export const helpReviewedAt = "2026-10-26";
type Guide = typeof guides[number];

export function HelpIndex() {
  const [query, setQuery] = useState("");
  const results = searchHelp(query);
  const categories = [...new Set(results.map(guide => guide.category))];
  return <ResourceLayout catalog path={helpPath} primaryEntity={{ "@type": "ItemList", "@id": `https://www.ruka.ai${helpPath}#lista`, itemListElement: guides.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.title, url: `https://www.ruka.ai${helpPath}/${item.slug}` })) }} title={helpTitle} description={helpDescription} eyebrow="Centro de ayuda" heading="Encuentra el paso que te falta." lead="De la primera conexión al cierre del período. Elige una tarea y revisa qué necesitas, cómo hacerla y cómo comprobar el resultado." showContact>
    <div className="max-w-2xl">
      <label htmlFor="help-search" className="v3-label">Buscar una tarea</label>
      <div className="relative">
        <Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-v3-muted" aria-hidden="true" />
        <input id="help-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Por ejemplo: recepción, unidad o nómina" className="v3-input !min-h-14 !pl-12 !pr-14 [&::-webkit-search-cancel-button]:appearance-none" />
        {query && <button onClick={() => setQuery("")} aria-label="Limpiar búsqueda" className="absolute right-1.5 top-1.5 grid h-11 w-11 place-items-center rounded-v3-sm text-v3-soft hover:bg-v3-wash hover:text-v3-fg"><X size={18} aria-hidden="true" /></button>}
      </div>
      <p role="status" className="v3-small mt-3 text-v3-muted">{results.length} {results.length === 1 ? "guía" : "guías"}{query ? " para esta búsqueda" : " de uso de Ruka"}</p>
    </div>
    {results.length === 0 ? <V3Card variant="dashed" className="mt-10 max-w-2xl">
      <h2 className="v3-h3">No encontramos esa tarea.</h2>
      <p className="mt-3 leading-7 text-v3-soft">Prueba con una palabra como compras, costos o facturación. Si necesitas ayuda con tu cuenta, utiliza el canal de soporte acordado con tu equipo.</p>
      <button onClick={() => setQuery("")} className="v3-text-link mt-4">Ver todas las guías <ArrowRight size={17} aria-hidden="true" /></button>
    </V3Card> : <div className="mt-10">{categories.map(category => <section key={category} className="grid gap-5 border-t border-v3-line py-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16 lg:py-10">
      <h2 className="v3-h3">{category}</h2>
      <div className="grid gap-4">{results.filter(guide => guide.category === category).map(guide => <article key={guide.slug}>
        <V3CardLink to={`${helpPath}/${guide.slug}`} className="group">
          <h3 className="flex items-start justify-between gap-4 text-xl font-semibold leading-snug tracking-tight group-hover:text-v3-accent">{guide.title}<ArrowUpRight size={18} className="mt-1 shrink-0 text-v3-accent" aria-hidden="true" /></h3>
          <p className="mt-2 max-w-2xl text-[0.9375rem] leading-7 text-v3-soft">{guide.description}</p>
          <p className="v3-small mt-4 text-v3-muted">{guide.steps.length} pasos · Incluye cómo comprobar el resultado</p>
        </V3CardLink>
      </article>)}</div>
    </section>)}</div>}
    <section className="mt-6 grid gap-4 border-t border-v3-line pt-10 md:grid-cols-2 lg:gap-6">
      <V3Card variant="panel" className="flex flex-col"><h2 className="v3-h3">¿Estás integrando por API?</h2><p className="mb-4 mt-3 leading-7 text-v3-soft">Consulta el contrato y los ejemplos de compras, ERP y webhooks. Las credenciales se administran fuera de estas guías.</p><V3TextLink to="/desarrolladores" className="mt-auto self-start">Ayuda para desarrolladores</V3TextLink></V3Card>
      <V3Card variant="panel" className="flex flex-col"><h2 className="v3-h3">¿Tu duda es tributaria?</h2><p className="mb-4 mt-3 leading-7 text-v3-soft">Separa el uso del producto de las reglas del SII. Revisa las fuentes oficiales y los límites de cada explicación.</p><V3TextLink to="/guias/compras" className="mt-auto self-start">Guías de compras y SII</V3TextLink></V3Card>
    </section>
  </ResourceLayout>;
}

function GuideLink({ href, label }: { href: string; label: string }) {
  return href.startsWith("https://") ? <a href={href} className="v3-text-link" target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={17} aria-hidden="true" /><span className="sr-only"> (abre otra pestaña)</span></a> : <V3TextLink to={href}>{label}</V3TextLink>;
}

export default function HelpGuide({ guide: supplied }: { guide?: Guide }) {
  const { slug } = useParams();
  const guide = supplied ?? guides.find(item => item.slug === slug);
  if (!guide) return <NotFound />;
  const path = `${helpPath}/${guide.slug}`;
  const url = `https://www.ruka.ai${path}`;
  const toc = [{ id: "antes-de-empezar", title: "Antes de empezar" }, ...guide.steps.map((step, index) => ({ id: `paso-${index + 1}`, title: `${index + 1}. ${step.title}` })), { id: "comprobar-resultado", title: "Comprobar el resultado" }, { id: "si-algo-no-cuadra", title: "Si algo no cuadra" }];
  return <V3PageShell stickyAction={false} seo={<MarketingSeo path={path} title={`${guide.title} | Ayuda Ruka`} description={guide.description} name={guide.title} primaryEntity={{ "@type": "TechArticle", "@id": `${url}#article`, headline: guide.title, description: guide.description, inLanguage: "es-CL", datePublished: helpReviewedAt, dateModified: helpReviewedAt, author: blogAuthorSchema, publisher: { "@id": "https://www.ruka.ai/#organization" }, mainEntityOfPage: { "@id": `${url}#webpage` } }} />}>
    <div id="contenido" className="v3-page">
      <div className="v3-container">
        <V3PageHead
          size="compact"
          trail={<V3Trail parents={[{ label: "Ruka", to: "/" }, { label: "Centro de ayuda", to: helpPath }]} current={guide.category} />}
          eyebrow={`${guide.steps.length} pasos`}
          title={guide.title}
          lead={guide.outcome}
        >
          <p className="v3-small mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-v3-muted"><a href={blogAuthor.url} rel="author" className="inline-flex min-h-11 items-center text-v3-soft underline decoration-v3-control underline-offset-4 hover:text-v3-fg">Camilo Silva · CEO y Founder de Ruka</a><span>Revisado el <time dateTime={helpReviewedAt}>26 de octubre de 2026</time></span></p>
        </V3PageHead>
        <div className="grid gap-10 border-t border-v3-line pt-8 lg:grid-cols-[260px_minmax(0,760px)] lg:gap-20 lg:pt-12">
          <GuideNavigation items={toc} label="Pasos de esta guía" />
          <article className="min-w-0">
            <V3Card as="section" variant="panel" id="antes-de-empezar">
              <h2 className="v3-h3">Antes de empezar</h2>
              <p className="mt-2 font-medium text-v3-accent">Para {guide.audience.toLowerCase()}</p>
              <p className="mt-4 text-[0.9375rem] leading-7 text-v3-soft">{guide.permission}</p>
              <p className="mt-4 border-t border-v3-line pt-4 text-[0.9375rem] leading-7 text-v3-soft">{guide.context}</p>
            </V3Card>
            <ol className="mt-12 space-y-12">{guide.steps.map((step, index) => <li key={step.title} id={`paso-${index + 1}`} className="grid gap-4 sm:grid-cols-[40px_minmax(0,1fr)] sm:gap-5">
              <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full border border-v3-line-strong bg-v3-wash font-semibold tabular-nums text-v3-accent">{index + 1}</span>
              <div className="min-w-0">
                <h2 className="text-balance text-2xl font-semibold leading-tight tracking-tight sm:pt-1">{step.title}</h2>
                <p className="mt-3 max-w-[66ch] leading-8 text-v3-soft">{step.text}</p>
                {guide.image && index === 2 && <figure className="mt-6">
                  <a href={guide.image.src} target="_blank" rel="noopener noreferrer" className="group block rounded-v3-lg"><span className="v3-shot block"><img src={guide.image.src} alt={guide.image.alt} width={guide.image.width} height={guide.image.height} loading="lazy" decoding="async" className="h-auto w-full" /></span><span className="v3-text-link mt-3 text-sm group-hover:underline"><ZoomIn size={16} aria-hidden="true" /> Ampliar captura<span className="sr-only"> (abre otra pestaña)</span></span></a>
                  <figcaption className="v3-small text-v3-muted">{guide.image.caption}</figcaption>
                </figure>}
              </div>
            </li>)}</ol>
            <V3Callout tone="ok" id="comprobar-resultado" className="mt-12 sm:!p-8">
              <h2 className="v3-h3 flex items-center gap-3"><Check size={22} className="shrink-0 text-v3-ok" aria-hidden="true" /> Cómo comprobar el resultado</h2>
              <p className="mt-3 text-base leading-7">{guide.check}</p>
            </V3Callout>
            <section id="si-algo-no-cuadra" className="mt-14">
              <h2 className="text-2xl font-semibold tracking-tight">Si algo no cuadra</h2>
              <div className="v3-disclosures mt-5">{guide.problems.map(problem => <V3Disclosure key={problem.title} summary={problem.title}><p>{problem.text}</p></V3Disclosure>)}</div>
            </section>
            <nav aria-label="Continuar con otra tarea" className="mt-12"><h2 className="v3-h3 mb-3">Para seguir</h2>{guide.related.map(link => <div key={link.href}><GuideLink {...link} /></div>)}</nav>
            <p className="v3-small mt-10 border-t border-v3-line pt-6 text-v3-muted">Las capturas son ejemplos de una demo autorizada. Tu interfaz puede variar por versión, permisos o módulos. Para un problema de tu cuenta, utiliza tu canal de soporte; no publiques contraseñas, certificados ni datos de terceros.</p>
            <ResourceNextStep path={path} />
          </article>
        </div>
      </div>
    </div>
  </V3PageShell>;
}
