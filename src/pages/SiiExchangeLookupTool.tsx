import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Content as SheetPanel } from "@radix-ui/react-dialog";
import { Sheet, SheetClose, SheetOverlay, SheetPortal, SheetTitle } from "@/components/ui/sheet";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowDown, ArrowRight, ChevronDown, ChevronRight, FileText, LifeBuoy, LockKeyhole, Mail, Settings2, X } from "lucide-react";
import { Helmet } from "react-helmet";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { ToolQuestions } from "@/components/resources/ToolQuestions";
import { buttonVariants } from "@/components/ui/button";
import { LookupForm } from "@/components/tools/sii-exchange/LookupForm";
import { siiExchangePath, siiExchangeTitle, siiExchangeDescription, siiFaqs, siiGuide, siiSteps } from "@/content/siiExchange";
import { organizationId } from "@/utils/structuredData";

const heading = "Consulta el correo de intercambio SII";
const canonical = `https://www.ruka.ai${siiExchangePath}`;
const toolSchema = {
  "@type": "WebApplication",
  "@id": `${canonical}#tool`,
  name: heading,
  url: canonical,
  description: siiExchangeDescription,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: "es-CL",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "CLP" },
  publisher: { "@id": organizationId },
  subjectOf: {
    "@type": "HowTo",
    "@id": `${canonical}#actualizar`,
    name: "Cómo cambiar el correo de intercambio en el SII",
    step: siiSteps.map((step, index) => ({
      "@type": "HowToStep", position: index + 1, ...step, url: `${canonical}#paso-${index + 1}`,
    })),
  },
};
const comparison = [
  ["Correo de intercambio DTE", "Recibe el XML de facturas, notas y otros DTE."],
  ["Correo de notificaciones SII", "Recibe avisos y comunicaciones tributarias."],
  ["Correo de cuentas por pagar", "Coordina solicitudes, copias legibles y datos de pago según el receptor."],
];

const helpTopics = [
  { id: "guia-dte", label: "Guía de recepción", icon: FileText },
  { id: "actualizar", label: "Actualizar la casilla", icon: Settings2 },
  { id: "preguntas", label: "Preguntas frecuentes", icon: LifeBuoy },
] as const;

type HelpTopic = (typeof helpTopics)[number]["id"];

function GuideSections({ panel = false }: { panel?: boolean }) {
  return <div className="space-y-8">
    {siiGuide.map(({ title, paragraphs }, index) => <section key={title} className="space-y-4">
      <h3 className="text-balance text-xl font-bold tracking-tight">{title}</h3>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {index === 0 && <dl id={panel ? "ayuda-tipos-de-correo" : "tipos-de-correo"} className="scroll-mt-28 divide-y divide-[#e0e0e8] rounded-xl bg-[#f9f9fb] px-4 sm:px-6">
        {comparison.map(([label, use]) => <div key={label} className="grid gap-1 py-3 sm:grid-cols-[1fr_1.4fr] sm:gap-5">
          <dt className="font-semibold">{label}</dt><dd>{use}</dd>
        </div>)}
      </dl>}
      {index === 1 && <p className="flex flex-wrap gap-x-5 gap-y-1">
        <a className="underline underline-offset-4" href="https://www.sii.cl/servicios_online/1039-.html">Factura electrónica en el SII</a>
        <a className="underline underline-offset-4" href="https://www.bcn.cl/leychile/">Biblioteca del Congreso Nacional</a>
      </p>}
      {index === 4 && <Link className="underline underline-offset-4" to="/blog/conciliar-facturas-ordenes-compra-recepciones">Guía para conciliar facturas, órdenes de compra y recepciones</Link>}
    </section>)}
  </div>;
}

function UpdateSteps({ panel = false }: { panel?: boolean }) {
  return <ol className="list-decimal space-y-5 pb-6 pl-5 marker:font-bold marker:text-[#3450cc]">
    {siiSteps.map(({ name, text }, index) => <li key={name} id={`${panel ? "ayuda-" : ""}paso-${index + 1}`}>
      <h3 className="font-semibold">{name}</h3><p>{text}</p>
    </li>)}
  </ol>;
}

export default function SiiExchangeLookupTool() {
  const { pathname, search } = useLocation();
  const [topic, setTopic] = useState<HelpTopic>("guia-dte");
  const [helpOpen, setHelpOpen] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const helpAnchor = useRef<string | null>(null);
  const trigger = useRef<HTMLAnchorElement | null>(null);
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const reader = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInteractive(true);
    const hash = window.location.hash.slice(1);
    const section = helpTopics.find(({ id }) => id === hash);
    if (section || hash === "tipos-de-correo" || /^paso-[1-4]$/.test(hash)) {
      helpAnchor.current = section ? null : `ayuda-${hash}`;
      setTopic(section?.id ?? (hash === "tipos-de-correo" ? "guia-dte" : "actualizar"));
      setHelpOpen(true);
    }
  }, []);

  function openHelp(event: MouseEvent<HTMLAnchorElement>, id: HelpTopic, anchor?: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger.current = event.currentTarget;
    helpAnchor.current = anchor ?? null;
    setTopic(id);
    setHelpOpen(true);
  }

  const activeTopic = helpTopics.find(({ id }) => id === topic);

  if (pathname.replace(/\/$/, "") === "/herramientas/correo-tributario-sii") {
    return <Navigate replace to={siiExchangePath + search} />;
  }

  return <>
    <MarketingSeo path={siiExchangePath} title={siiExchangeTitle} description={siiExchangeDescription}
      name={heading} primaryEntity={toolSchema} faqs={siiFaqs} />
    <Helmet><meta name="referrer" content="no-referrer" /><link rel="icon" type="image/svg+xml" href="/sii-exchange.svg" /><link rel="manifest" href="/sii-exchange.webmanifest" /></Helmet>
    <a href="#consulta" className="sr-only z-[100] rounded bg-background p-4 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Saltar a la consulta</a>
    <Navbar />
    <main data-sii-exchange className="min-h-screen bg-white text-[#343a40] [font-family:Avenir,system-ui,sans-serif] selection:bg-[#eef1fd] selection:text-[#3450cc]">
      <div className="border-b border-[#e0e0e8] bg-[#f9f9fb]">
        <div className="mx-auto max-w-6xl px-5 pb-10 pt-20 sm:px-8 sm:pb-16 sm:pt-28">
          <nav aria-label="Migas de pan" className="mb-5 flex flex-wrap items-center gap-x-2 text-sm text-[#4b5259] sm:mb-8">
            <Link className="inline-flex min-h-11 items-center rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-[#4e68eb]" to="/">Inicio</Link><ChevronRight size={13} aria-hidden />
            <Link className="inline-flex min-h-11 items-center rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-[#4e68eb]" to="/recursos">Recursos</Link><ChevronRight size={13} aria-hidden />
            <span aria-current="page" className="font-medium text-[#343a40]">Correo de intercambio SII</span>
          </nav>
          <header className="mb-6 max-w-3xl sm:mb-8">
            <h1 className="text-pretty text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.03em]">{heading}</h1>
            <p className="mt-3 max-w-xl text-pretty leading-relaxed text-[#4b5259] sm:mt-4 sm:text-lg">Encuentra dónde enviar el XML de una factura electrónica. Consulta por RUT, gratis y sin registro.</p>
            <noscript><p className="mt-4 text-sm">Activa JavaScript para consultar por RUT.</p></noscript>
          </header>
          <div id="consulta" tabIndex={-1} className="grid scroll-mt-24 overflow-clip rounded-2xl border border-[#e0e0e8] bg-white lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <LookupForm />
            <aside aria-labelledby="lookup-help" className="border-t border-[#e0e0e8] bg-[#eef1fd] p-5 sm:p-8 lg:border-l lg:border-t-0">
              <Mail size={22} className="text-[#3450cc]" aria-hidden />
              <h2 id="lookup-help" className="mt-3 text-lg font-bold tracking-tight">¿Qué correo necesitas?</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#4b5259]">Para entregar el XML, usa la casilla de intercambio. Para coordinar pagos o enviar una copia legible, confirma el contacto con tu cliente.</p>
              <a className="mt-3 inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-[#3450cc] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-[#4e68eb]" href="#tipos-de-correo" aria-haspopup="dialog" onClick={(event) => openHelp(event, "guia-dte", "ayuda-tipos-de-correo")}>Comparar tipos de correo <ArrowDown size={15} aria-hidden /></a>
              <p className="mt-3 flex items-start gap-2 border-t border-[#e0e0e8] pt-4 text-xs leading-5 text-[#4b5259]"><LockKeyhole size={15} className="mt-0.5 shrink-0" aria-hidden /> El historial de RUT queda en este navegador.</p>
            </aside>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
        <nav aria-label="Ayuda sobre la consulta" className="grid gap-2 border-b border-[#e0e0e8] py-4 sm:grid-cols-3 sm:gap-4">
          {helpTopics.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#${id}`} aria-haspopup="dialog" onClick={(event) => openHelp(event, id)} className="flex min-h-12 items-center gap-3 rounded-lg border border-[#e0e0e8] px-3 text-sm font-semibold text-[#3450cc] hover:bg-[#eef1fd] focus-visible:outline focus-visible:outline-[#4e68eb]">
              <Icon size={17} aria-hidden /> {label} <ChevronRight size={16} className="ml-auto shrink-0" aria-hidden />
            </a>
          ))}
        </nav>
        <Sheet open={helpOpen} onOpenChange={setHelpOpen}>
          <SheetPortal>
            <SheetOverlay className="z-[60] bg-[#22262a]/35 motion-reduce:animate-none" />
            <SheetPanel
              aria-describedby={undefined}
              className="fixed inset-y-0 right-0 z-[61] flex h-dvh w-full flex-col border-l border-[#e0e0e8] bg-white text-[#343a40] shadow-xl [font-family:Avenir,system-ui,sans-serif] sm:max-w-[38rem] motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-right motion-safe:data-[state=open]:duration-200"
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                panelTitle.current?.focus();
                if (helpAnchor.current) document.getElementById(helpAnchor.current)?.scrollIntoView?.({ block: "start" });
              }}
              onCloseAutoFocus={(event) => { event.preventDefault(); trigger.current?.focus(); }}
            >
              <header className="shrink-0 border-b border-[#e0e0e8] bg-[#f9f9fb] px-5 pt-4 sm:px-7">
                <div className="flex items-center justify-between gap-3">
                  <SheetTitle ref={panelTitle} tabIndex={-1} className="rounded text-xl font-bold tracking-tight focus:outline-none sm:text-2xl">{activeTopic?.label}</SheetTitle>
                  <SheetClose aria-label="Cerrar ayuda" className="grid size-11 shrink-0 place-items-center rounded-lg text-[#343a40] hover:bg-[#eef1fd] focus-visible:outline focus-visible:outline-[#4e68eb]"><X size={20} aria-hidden /></SheetClose>
                </div>
                <nav aria-label="Secciones de ayuda" className="flex flex-wrap gap-x-2 pt-2">
                  {helpTopics.map(({ id, label }) => (
                    <button key={id} type="button" aria-current={topic === id ? "true" : undefined}
                      onClick={() => { setTopic(id); if (reader.current) reader.current.scrollTop = 0; }}
                      className="min-h-11 rounded-t border-b-2 border-transparent px-2 text-sm font-semibold text-[#4b5259] hover:text-[#3450cc] focus-visible:outline focus-visible:outline-[#4e68eb] aria-[current=true]:border-[#3450cc] aria-[current=true]:text-[#3450cc]">{label}</button>
                  ))}
                </nav>
              </header>
              <div ref={reader} role="region" aria-label="Contenido de ayuda" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 text-base leading-[1.65] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#4e68eb] sm:px-7 sm:py-8">
                {topic === "guia-dte" && <GuideSections panel />}
                {topic === "actualizar" && <UpdateSteps panel />}
                {topic === "preguntas" && <div className="divide-y divide-[#e0e0e8]">
                  {siiFaqs.map(({ question, answer }) => <details key={question} className="group">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded py-3 font-bold focus-visible:outline focus-visible:outline-[#4e68eb] [&::-webkit-details-marker]:hidden">{question}<ChevronDown size={17} aria-hidden className="shrink-0 text-[#3450cc] group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-150" /></summary>
                    <p className="pb-4 text-[#4b5259]">{answer}</p>
                  </details>)}
                </div>}
              </div>
            </SheetPanel>
          </SheetPortal>
        </Sheet>
        <div hidden={interactive}>
        <article aria-labelledby="guia-dte" className="mx-auto max-w-[70ch] space-y-9 py-10 text-base leading-[1.65] sm:py-16">
          <header className="border-b border-[#e0e0e8] pb-5">
            <h2 id="guia-dte" className="scroll-mt-28 text-balance text-3xl font-bold tracking-[-0.03em] sm:text-[2.375rem]">Guía de recepción de facturas electrónicas</h2>
            <p className="mt-3 text-sm text-[#4b5259]">Equipo editorial de Ruka · <time dateTime="2026-12-15">15 de diciembre de 2026</time></p>
          </header>
          <GuideSections />
          <details id="actualizar" className="group scroll-mt-28 rounded-xl border border-[#e0e0e8] px-5 sm:px-6">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded text-lg font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4e68eb] [&::-webkit-details-marker]:hidden">Cómo cambiar el correo de intercambio en el SII <ChevronDown size={18} aria-hidden className="shrink-0 text-[#3450cc] motion-safe:transition-transform motion-safe:duration-150 group-open:rotate-180" /></summary>
            <UpdateSteps />
          </details>
        </article>
        <div id="preguntas" className="scroll-mt-28"><ToolQuestions faqs={siiFaqs} title="Preguntas sobre la casilla de intercambio DTE" returnTo="#consulta" returnLabel="Volver a la consulta ↑" /></div>
        </div>
        <aside className="mt-14 rounded-2xl bg-[#eef1fd] p-6 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
          <div><h2 className="text-2xl font-bold tracking-tight">Audita tus compras a partir del XML</h2>
          <p className="mt-3 max-w-2xl leading-7 text-foreground">Ruka registra tus compras y te ayuda a revisar los documentos recibidos antes de pagar.</p></div>
          <Link to="/register" className={buttonVariants({ className: "mt-5 min-h-11 shrink-0 gap-2 rounded-lg bg-[#3450cc] hover:bg-[#2942ad] sm:mt-0" })}>Probar Ruka <ArrowRight size={16} aria-hidden /></Link>
        </aside>
      </div>
    </main>
    <Footer />
  </>;
}
