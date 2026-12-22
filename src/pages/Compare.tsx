import { useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, Search, X, Maximize2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Card, V3CardLink } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import NotFound from "@/pages/NotFound";
import { blogAuthorSchema } from "@/content/blog/author";
import comparisons from "@/content/comparisons.json";
import pageModified from "@/content/pageModified.json";
import { comparisonExperience } from "@/content/comparisonExperience";
import { ComparisonTasks } from "@/components/resources/ComparisonTasks";
import { ComparisonFit, ComparisonInspect, ComparisonSnapshot } from "@/components/resources/ComparisonDecision";
import { ComparisonReadiness } from "@/components/resources/ComparisonReadiness";
import { ComparisonQuestions } from "@/components/resources/ComparisonQuestions";

type Guide = typeof comparisons[number];
const logos: Record<string, string> = { Nubox: "/integrations/nubox.svg", Defontana: "/integrations/defontana.svg", Chipax: "/integrations/chipax.png", KAME: "/integrations/kame.png", Bsale: "/integrations/bsale.png" };
const topics = ["Todas", "Facturación y cobranza", "ERP y contabilidad", "Finanzas y tesorería", "Ventas e inventario", "API y automatización"];

const anchors = [
  { id: "encaje", label: "Dónde encaja" },
  { id: "ruka-en-operacion", label: "Ruka en acción" },
  { id: "comparacion", label: "Tarea por tarea" },
  { id: "caso", label: "Un caso concreto" },
  { id: "antes-de-cambiar", label: "Mi pauta" },
  { id: "preguntas", label: "Preguntas" },
  { id: "fuentes", label: "Fuentes" },
] as const;

function Frame({ seo, pageLinks, children }: { seo: ReactNode; pageLinks?: typeof anchors; children: ReactNode }) {
  return <V3PageShell stickyAction={false} seo={seo} pageLinks={pageLinks}>
    <div id="contenido" className="v3-page"><div className="v3-container">{children}</div></div>
  </V3PageShell>;
}

function NextStep() {
  return <aside data-resource-next-step className="v3-next">
    <h2 className="v3-h2 !max-w-[26ch]">Tu equipo no necesita otra tarea. Necesita terminar la que ya tiene.</h2>
    <p className="v3-body mt-4">Cuéntanos qué siguen haciendo a mano. Revisamos contigo cómo podría operarlo Ruka sobre los sistemas que ya usan.</p>
    <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6"><V3ButtonLink to="/register">Agendar 30 min</V3ButtonLink><V3TextLink data-resource-product to="/one">Conocer Ruka One</V3TextLink></div>
    <p className="v3-hint">Sin compromiso.</p>
  </aside>;
}

function PurchaseExample() {
  const [pack, setPack] = useState<"box" | "sack">("box");
  const item = pack === "box" ? { name: "Caja de 6 kg", total: 18000, quantity: 6 } : { name: "Saco de 25 kg", total: 80000, quantity: 25 };
  const currency = (value: number) => new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(value);
  return <V3Card variant="panel" flush>
    <div className="p-5 sm:p-8"><h3 className="v3-h3">Mismo insumo. Otra presentación.</h3><p className="mt-2 text-[0.9375rem] leading-7 text-v3-soft">Cambia el envase y compara sobre la misma unidad.</p>
      <div className="v3-seg v3-seg--block mt-5" role="group" aria-label="Presentación de compra">{([['box', 'Caja de 6 kg'], ['sack', 'Saco de 25 kg']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={pack === value} onClick={() => setPack(value)} className="v3-seg__item !px-2">{label}</button>)}</div>
      <div className="mt-7 flex items-end justify-between gap-4"><div><p className="text-sm text-v3-muted">En la factura</p><p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">{currency(item.total)}</p></div><p className="pb-1 text-sm text-v3-soft">por {item.name.toLowerCase()}</p></div>
    </div>
    <div className="border-t border-v3-line-strong bg-v3-wash p-5 sm:p-8" aria-live="polite" aria-atomic="true"><p className="text-sm font-semibold text-v3-accent">La unidad con que decides</p><p className="v3-figure mt-3">{currency(item.total / item.quantity)}<span className="ml-2 text-lg font-medium tracking-normal text-v3-soft">/ kg</span></p><p className="mt-3 text-[0.9375rem] leading-7 text-v3-soft">{pack === "box" ? "El total de la factura no basta para comparar costos." : "Esta presentación cuesta 6,67% más por kilo que la caja."}</p><p className="v3-hint">Ejemplo interactivo en CLP, con importes netos y equivalencias conocidas. No son datos de un cliente.</p></div>
  </V3Card>;
}

export function CompareIndex() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("Todas");
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const results = comparisons.filter(item => (topic === "Todas" || item.category === topic) && normalize(`${item.brand} ${item.category} ${item.headline}`).includes(normalize(query.trim())));
  return <Frame seo={<MarketingSeo path="/comparar" primaryEntity={{ "@type": "ItemList", "@id": `https://www.ruka.ai/comparar#lista`, itemListElement: comparisons.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: `Ruka vs. ${item.brand}`, url: `https://www.ruka.ai/comparar/${item.slug}` })) }} title="Ruka vs. otras soluciones: compara por proceso | Ruka" description="Compara Ruka con Emisso, Tupana, Wasabil, Nubox, Defontana, Chipax, KAME, Bsale y Clay. Diferencias concretas para elegir por el trabajo que necesitas resolver." name="Elige por el trabajo que necesitas resolver." />}>
    <V3PageHead
      size="compact"
      trail={<V3Trail parents={[{ label: "Ruka", to: "/" }, { label: "Recursos", to: "/recursos" }]} current="Comparativas de software" />}
      title="Elige por el trabajo que necesitas resolver."
      lead="ERP, facturador, finanzas o automatización. Entiende dónde aporta Ruka, qué puedes conservar y qué cambia en tu operación."
    />
    <section className="border-t border-v3-line pt-8" aria-label="Buscar comparativas">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"><div><h2 className="v3-h3">¿Qué alternativa estás mirando?</h2><p className="mt-2 text-v3-soft">Nueve guías, escritas desde problemas distintos.</p></div>
        <div className="relative w-full lg:w-96"><label htmlFor="comparison-search" className="sr-only">Buscar una alternativa</label><Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-v3-muted" /><input id="comparison-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Buscar empresa o proceso" className="v3-input !pl-11" /></div>
      </div>
      <div className="v3-seg mt-6" role="group" aria-label="Filtrar por necesidad">{topics.map(item => <button key={item} type="button" aria-pressed={topic === item} onClick={() => setTopic(item)} className="v3-seg__item max-sm:!px-3">{item}</button>)}</div>
      <p role="status" className="v3-small mb-4 mt-6 text-v3-muted">{results.length} {results.length === 1 ? "comparativa" : "comparativas"}</p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{results.map(item => <V3CardLink key={item.slug} to={`/comparar/${item.slug}`} className="!flex flex-col">
        <div className="flex min-h-12 items-center justify-between gap-4"><span className="text-sm text-v3-muted">{item.category}</span>{logos[item.brand] && <span className="v3-tile shrink-0"><img src={logos[item.brand]} alt="" width="100" height="32" loading="lazy" className="h-7 w-20 object-contain" /></span>}</div>
        <h3 className="mt-5 text-2xl font-semibold tracking-tight">Ruka vs. {item.brand}</h3><p className="mt-3 text-lg font-medium leading-7">{item.headline}</p><p className="mb-6 mt-3 text-[0.9375rem] leading-7 text-v3-soft">{item.intro}</p><span className="v3-text-link mt-auto border-t border-v3-line !flex justify-between pt-4">Explorar comparación <ArrowRight size={18} aria-hidden="true" /></span>
      </V3CardLink>)}</div>
      {!results.length && <V3Card variant="dashed" className="max-w-2xl"><p className="v3-h3">No encontramos esa alternativa.</p><p className="mt-3 leading-7 text-v3-soft">Prueba con el nombre de la empresa o vuelve a ver todas las guías.</p><button type="button" onClick={() => { setQuery(""); setTopic("Todas"); }} className="v3-text-link mt-4">Limpiar filtros <X size={16} aria-hidden="true" /></button></V3Card>}
    </section>
    <section className="v3-block grid gap-10 md:grid-cols-2 lg:gap-16"><div><h2 className="v3-h3">A veces no necesitas cambiar de software.</h2><p className="mt-4 leading-8 text-v3-soft">Si tu ERP, POS o contabilidad ya funciona, el siguiente paso puede ser automatizar el trabajo que ocurre entre ellos. Una integración útil tiene un alcance concreto, no solo una lista de logos.</p><V3TextLink to="/integraciones" className="mt-4">Cómo trabaja Ruka con tus sistemas</V3TextLink></div><div><h2 className="v3-h3">¿Todavía trabajas con planillas?</h2><div className="mt-4 divide-y divide-v3-line border-y border-v3-line"><V3TextLink to="/blog/registro-compras-excel-vs-automatizacion" className="!flex justify-between py-2">Excel o registro automático</V3TextLink><V3TextLink to="/blog/ocr-facturas-vs-registro-automatico" className="!flex justify-between py-2">Leer una factura o completar el proceso</V3TextLink></div></div></section>
    <NextStep />
  </Frame>;
}

function ProductProof({ guide }: { guide: Guide }) {
  const experience = comparisonExperience[guide.brand];
  const receipt = experience.proof === "receipt";
  const image = receipt
    ? { src: "/blog/2026-10/recepcion-cantidades-demo.jpg", width: 850, height: 558, alt: "Recepción en Ruka: 14 kg recibidos de 16 kg esperados, con una incidencia marcada." }
    : { src: "/blog/2026-10/registro-lineas-demo.jpg", width: 1015, height: 397, alt: "Detalle de una compra en Ruka: productos del proveedor, cantidades, unidades, costo e insumo maestro relacionado." };
  return <section id="ruka-en-operacion" className="v3-block">
    <h2 className="v3-h2 !max-w-[26ch]">{experience.proofTitle}</h2><p className="v3-body mt-5">{experience.proofLead}</p>
    <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
      <V3Card variant="panel" flush><figure>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 text-sm"><span className="font-semibold">Ruka / {receipt ? "Recepción de compras" : "Detalle de compra"}</span><span className="text-v3-muted">Demo · Datos de ejemplo</span></div>
        <Dialog><DialogTrigger asChild><button type="button" aria-label={receipt ? "Ampliar recepción en Ruka" : "Ampliar detalle de compra en Ruka"} className="group block w-full px-3 text-left focus-visible:!-outline-offset-2 sm:px-5"><span className="v3-shot block !rounded-v3-md"><img {...image} loading="lazy" className="h-auto w-full" /></span><span className="flex min-h-14 items-center justify-between gap-3 px-2 text-sm font-semibold text-v3-accent sm:px-0"><span className="group-hover:underline group-hover:underline-offset-4">Explorar el detalle</span><span className="flex items-center gap-2"><Maximize2 size={16} aria-hidden="true" /> Ampliar captura</span></span></button></DialogTrigger><DialogContent className={`max-h-[90dvh] w-[96vw] overflow-auto !rounded-v3-lg border-v3-line-strong bg-v3-raise text-v3-fg motion-reduce:!animate-none [&>button]:right-2 [&>button]:top-2 [&>button]:flex [&>button]:min-h-11 [&>button]:min-w-11 [&>button]:items-center [&>button]:justify-center ${receipt ? "max-w-[900px]" : "max-w-[1066px]"}`}><DialogTitle className="pr-10 text-xl">{receipt ? "Recepción en Ruka" : "Detalle de compra en Ruka"}</DialogTitle><DialogDescription>Captura de la demo con datos de ejemplo. Desliza horizontalmente para revisar el detalle en un teléfono.</DialogDescription><div tabIndex={0} role="region" aria-label="Captura ampliada, desplazable horizontalmente" className="overflow-x-auto rounded-v3-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v3-accent"><img {...image} className="h-auto min-w-[850px] max-w-none" /></div></DialogContent></Dialog>
        <figcaption className="v3-small border-t border-v3-line px-5 py-4 text-v3-muted">Captura real de la demo de Ruka. Datos de ejemplo, no resultados de un cliente.</figcaption>
      </figure></V3Card>
      <ComparisonInspect guide={guide} />
    </div>
    <V3TextLink to="/productos/registro-de-compras" className="mt-8">Ver el registro de compras de Ruka</V3TextLink>
  </section>;
}

export default function Comparison({ comparison: supplied }: { comparison?: Guide }) {
  const { slug } = useParams();
  const guide = supplied ?? comparisons.find(item => item.slug === slug);
  if (!guide) return <NotFound />;
  return <ComparisonDetail key={guide.slug} guide={guide} />;
}

function ComparisonDetail({ guide }: { guide: Guide }) {
  const [priorities, setPriorities] = useState<string[]>([]);
  const experience = comparisonExperience[guide.brand];
  const path = `/comparar/${guide.slug}`;
  const date = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${guide.reviewedAt}T12:00:00Z`));
  const position = comparisons.findIndex(item => item.slug === guide.slug);
  const following = comparisons.map((_, index) => comparisons[(position + index + 1) % comparisons.length]).filter(item => item.slug !== guide.slug);
  const related = [...following.filter(item => item.category === guide.category), ...following.filter(item => item.category !== guide.category)].slice(0, 3);
  return <Frame pageLinks={anchors} seo={<MarketingSeo path={path} title={guide.title} description={guide.description} name={`Ruka vs. ${guide.brand}`} faqs={guide.faqs} primaryEntity={{ "@type": "Article", "@id": `https://www.ruka.ai${path}#guide`, headline: `Ruka vs. ${guide.brand}`, description: guide.description, datePublished: guide.publishedAt, dateModified: pageModified[path as keyof typeof pageModified] ?? guide.publishedAt, inLanguage: "es-CL", isAccessibleForFree: true, articleSection: guide.category, citation: guide.sources.map(source => ({ "@type": "CreativeWork", name: source.label, url: source.url })), author: blogAuthorSchema, publisher: { "@id": "https://www.ruka.ai/#organization" }, mainEntityOfPage: { "@id": `https://www.ruka.ai${path}#webpage` } }} />}>
    <V3PageHead
      className="!mb-8"
      trail={<V3Trail parents={[{ label: "Ruka", to: "/" }, { label: "Todas las comparativas", to: "/comparar" }]} current={guide.category} />}
      title={<><span className="text-v3-accent">Ruka</span>{" "}<span className="text-[0.6em] font-normal text-v3-muted">vs.</span>{" "}{guide.brand}</>}
      aside={<ComparisonSnapshot guide={guide} />}
    >
      <p className="mt-5 max-w-xl text-balance text-2xl font-medium leading-snug tracking-tight sm:text-[1.75rem]">{guide.headline}</p>
      <p className="mt-5 max-w-xl leading-7 text-v3-soft">{guide.intro}</p>
      <div className="v3-page-head__actions"><a href="#comparacion" className="v3-btn">Comparar por tarea <ArrowRight className="v3-btn__icon" strokeWidth={2.25} aria-hidden="true" /></a><a href="#antes-de-cambiar" className="v3-text-link">Preparar mi decisión</a></div>
      <p className="v3-hint !mt-5">6 tareas · Fuentes oficiales · Una pauta para tu equipo</p>
    </V3PageHead>
    <div className="v3-small flex flex-wrap items-center gap-x-6 text-v3-muted"><Link to="/about" className="inline-flex min-h-11 items-center text-v3-soft underline decoration-v3-control underline-offset-4 hover:text-v3-fg">Camilo Silva, CEO y Founder de Ruka</Link><span>Revisado el <time dateTime={guide.reviewedAt}>{date}</time></span><a href="#fuentes" className="inline-flex min-h-11 items-center text-v3-soft underline decoration-v3-control underline-offset-4 hover:text-v3-fg">Fuentes y criterio editorial</a></div>
    <nav aria-label="En esta comparativa" className="mt-4 grid grid-cols-2 gap-x-5 border-y border-v3-line py-2 text-sm sm:flex sm:flex-wrap sm:gap-x-7">{anchors.map(({ id, label }, i) => <a key={id} href={`#${id}`} className="v3-text-link"><span className="font-mono text-[13px] font-normal text-v3-muted">0{i + 1}</span>{label}</a>)}</nav>
    <ComparisonFit key={`fit-${guide.slug}`} guide={guide} />
    <ProductProof guide={guide} />
    <ComparisonTasks key={`tasks-${guide.slug}`} guide={guide} priorities={priorities} onPrioritiesChange={setPriorities} />
    <section id="caso" className="v3-block">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <p className="v3-page-head__eyebrow">Un caso para llevar a tu operación</p>
          <h2 className="v3-h2">{guide.scenario.title}</h2>
          <p className="v3-body mt-5 !leading-[1.7]">{guide.scenario.text}</p>
          <p className="mt-4 max-w-[66ch] text-[0.9375rem] leading-7 text-v3-soft">{experience.practice}</p>
          {experience.costExample && <p className="v3-hint !mt-5">El ejemplo editable ilustra el cálculo, no el comportamiento de {guide.brand}.</p>}
        </div>
        {experience.costExample ? <PurchaseExample key={guide.slug} /> : <V3Card variant="panel" className="self-start"><h3 className="v3-h3">Qué debería quedar claro</h3><ul className="mt-4 divide-y divide-v3-line">{guide.scenario.evidence.map(text => <li key={text} className="flex gap-3 py-4 last:pb-0"><Check size={19} className="mt-1 shrink-0 text-v3-accent" aria-hidden="true" /><span className="leading-7 text-v3-soft">{text}</span></li>)}</ul></V3Card>}
      </div>
      {experience.costExample && <div className="mt-12"><h3 className="v3-h3">Qué debería quedar claro</h3><ul className="mt-5 grid gap-4 md:grid-cols-3">{guide.scenario.evidence.map(text => <V3Card as="li" key={text} className="flex gap-3"><Check size={18} className="mt-1 shrink-0 text-v3-accent" aria-hidden="true" /><span className="text-[0.9375rem] leading-7 text-v3-soft">{text}</span></V3Card>)}</ul></div>}
    </section>
    <ComparisonReadiness key={`readiness-${guide.slug}`} guide={guide} priorities={priorities} />
    <ComparisonQuestions key={`questions-${guide.slug}`} guide={guide} />
    <section id="fuentes" className="v3-block"><h2 className="v3-h3">Fuentes y criterio editorial</h2><p className="mt-4 max-w-3xl text-[0.9375rem] leading-7 text-v3-soft">Esta comparación está escrita por Ruka. Describimos {guide.brand} a partir de sus fuentes oficiales, no de una prueba de su servicio. Las recomendaciones son nuestro criterio editorial. Una función no documentada no se considera inexistente; disponibilidad e implementación se confirman con cada proveedor.</p><ol className="mt-6 grid gap-x-12 border-t border-v3-line md:grid-cols-2">{guide.sources.map((source, i) => <li id={`fuente-${i + 1}`} key={source.url} className="border-b border-v3-line py-1.5 target:bg-v3-wash"><a href={source.url} target="_blank" rel="noopener noreferrer" className="v3-text-link !flex text-sm"><span className="font-normal text-v3-muted">[{i + 1}]</span><span className="flex-1">{source.label}</span><ArrowUpRight size={15} className="shrink-0" aria-hidden="true" /><span className="sr-only"> (abre en otra pestaña)</span></a></li>)}</ol><div className="mt-5 flex flex-wrap items-center gap-x-6 text-sm"><p className="text-v3-muted">Alcance de Ruka:</p><V3TextLink arrow={false} to="/productos/registro-de-compras">Registro de compras</V3TextLink><V3TextLink arrow={false} to="/productos/facturacion-electronica">RukaFactura</V3TextLink><V3TextLink arrow={false} to="/desarrolladores">API de compras</V3TextLink></div></section>
    <NextStep />
    <section className="mt-16 lg:mt-24"><h2 className="v3-h3">¿Estás mirando otra alternativa?</h2><p className="mt-3 leading-7 text-v3-soft">Sigue comparando por el trabajo que necesitas resolver.</p><div className="mt-6 grid gap-4 md:grid-cols-3">{related.map(item => <V3CardLink key={item.slug} to={`/comparar/${item.slug}`} className="!flex flex-col"><span className="text-xl font-semibold tracking-tight">Ruka vs. {item.brand}</span><span className="mb-5 mt-3 text-[0.9375rem] leading-7 text-v3-soft">{item.headline}</span><ArrowRight size={18} aria-hidden="true" className="mt-auto text-v3-accent" /></V3CardLink>)}</div></section>
  </Frame>;
}
