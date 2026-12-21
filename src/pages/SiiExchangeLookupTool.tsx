import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Content as SheetPanel } from "@radix-ui/react-dialog";
import { Sheet, SheetClose, SheetOverlay, SheetPortal, SheetTitle } from "@/components/ui/sheet";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown, ChevronRight, FileText, LifeBuoy, LockKeyhole, Mail, Settings2, X } from "lucide-react";
import { Helmet } from "react-helmet";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { cn } from "@/lib/utils";
import { trackV3Exit } from "@/utils/v3Onboarding";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { ToolQuestions } from "@/components/resources/ToolQuestions";
import { LookupForm } from "@/components/tools/sii-exchange/LookupForm";
import { siiExchangePath, siiExchangeTitle, siiExchangeDescription, siiFaqs, siiGuide, siiSteps } from "@/content/siiExchange";
import { organizationId } from "@/utils/structuredData";

const heading = "Consulta el correo de intercambio SII";
const pageLinks = [{ id: "consulta", label: "Consulta por RUT" }, { id: "ayuda", label: "Ayuda" }, { id: "probar-ruka", label: "Probar Ruka" }] as const;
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
      <h3 className={cn("text-balance text-xl font-bold tracking-tight", panel && "text-[var(--v3-fg)]")}>{title}</h3>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {index === 0 && <dl id={panel ? "ayuda-tipos-de-correo" : "tipos-de-correo"} className={cn("scroll-mt-28 divide-y rounded-[var(--v3-r-md)] px-4 sm:px-6", panel ? "divide-[var(--v3-line)] bg-[var(--v3-bg-sunk)]" : "divide-[var(--app-border)] bg-[var(--app-bg)]")}>
        {comparison.map(([label, use]) => <div key={label} className="grid gap-1 py-3 sm:grid-cols-[1fr_1.4fr] sm:gap-5">
          <dt className={cn("font-semibold", panel && "text-[var(--v3-fg)]")}>{label}</dt><dd>{use}</dd>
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
  return <ol className={cn("list-decimal space-y-5 pb-6 pl-5 marker:font-bold", panel ? "marker:text-[var(--v3-brand-soft)]" : "marker:text-[var(--app-primary-dark)]")}>
    {siiSteps.map(({ name, text }, index) => <li key={name} id={`${panel ? "ayuda-" : ""}paso-${index + 1}`}>
      <h3 className={cn("font-semibold", panel && "text-[var(--v3-fg)]")}>{name}</h3><p>{text}</p>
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
  const lookup = useRef<HTMLDivElement>(null);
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

  return <V3PageShell objective="purchases" stickyAction={false} pageLinks={pageLinks} seo={<>
    <MarketingSeo path={siiExchangePath} title={siiExchangeTitle} description={siiExchangeDescription}
      name={heading} primaryEntity={toolSchema} faqs={siiFaqs} />
    <Helmet><meta name="referrer" content="no-referrer" /><link rel="icon" type="image/svg+xml" href="/sii-exchange.svg" /><link rel="manifest" href="/sii-exchange.webmanifest" /></Helmet>
  </>}>
    <div ref={lookup} data-sii-exchange>
      <div className="v3-container pb-6 pt-20 sm:pb-8 sm:pt-28">
        <nav aria-label="Migas de pan" className="mb-5 flex flex-wrap items-center gap-x-2 text-sm text-[var(--v3-fg-soft)] sm:mb-8">
          <Link className="inline-flex min-h-11 items-center rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-[var(--v3-brand)]" to="/">Inicio</Link><ChevronRight size={13} aria-hidden />
          <Link className="inline-flex min-h-11 items-center rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-[var(--v3-brand)]" to="/recursos">Recursos</Link><ChevronRight size={13} aria-hidden />
          <span aria-current="page" className="font-medium text-[var(--v3-fg)]">Correo de intercambio SII</span>
        </nav>
        <header className="v3-enter mb-7 max-w-3xl sm:mb-10">
          <h1 className="v3-h1 text-balance">{heading}</h1>
          <p className="v3-lead mt-4 max-w-xl text-pretty">Encuentra dónde enviar el XML de una factura electrónica. Consulta por RUT, gratis y sin registro.</p>
          <noscript><p className="mt-4 text-sm">Activa JavaScript para consultar por RUT.</p></noscript>
        </header>
        <div id="consulta" tabIndex={-1} className="grid overflow-clip rounded-[var(--v3-r-lg)] border border-[var(--v3-line-strong)] bg-[var(--v3-bg-raise)] text-[var(--v3-fg)] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <LookupForm />
          <aside aria-labelledby="lookup-help" className="border-t border-[var(--v3-line)] bg-[var(--v3-bg-sunk)] p-5 sm:p-8 lg:border-l lg:border-t-0">
            <Mail size={22} className="text-[var(--v3-brand-soft)]" aria-hidden />
            <h2 id="lookup-help" className="v3-h3 mt-3">¿Qué correo necesitas?</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--v3-fg-soft)]">Para entregar el XML, usa la casilla de intercambio. Para coordinar pagos o enviar una copia legible, confirma el contacto con tu cliente.</p>
            <a className="mt-3 inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-[var(--v3-brand-soft)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-[var(--v3-brand-soft)]" href="#tipos-de-correo" aria-haspopup="dialog" onClick={(event) => openHelp(event, "guia-dte", "ayuda-tipos-de-correo")}>Comparar tipos de correo <ChevronRight size={15} aria-hidden /></a>
            <p className="mt-3 flex items-start gap-2 border-t border-[var(--v3-line)] pt-4 text-xs leading-5 text-[var(--v3-fg-soft)]"><LockKeyhole size={15} className="mt-0.5 shrink-0" aria-hidden /> El historial de RUT queda en este navegador.</p>
          </aside>
        </div>
      </div>
      <div className="v3-container pb-16 sm:pb-24">
        <nav id="ayuda" aria-label="Ayuda sobre la consulta" className="grid gap-2 md:grid-cols-3 md:gap-3">
          {helpTopics.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#${id}`} aria-haspopup="dialog" onClick={(event) => openHelp(event, id)} className="flex min-h-12 items-center gap-3 rounded-[var(--v3-r-md)] border border-[var(--v3-line-strong)] bg-[var(--v3-bg-raise)] px-4 py-2 text-sm font-semibold text-[var(--v3-fg)] hover:border-[var(--v3-brand-soft)] hover:bg-[var(--v3-brand-wash)] motion-safe:transition-colors">
              <Icon size={17} aria-hidden /> {label} <ChevronRight size={16} className="ml-auto shrink-0" aria-hidden />
            </a>
          ))}
        </nav>
        <Sheet open={helpOpen} onOpenChange={setHelpOpen}>
          <SheetPortal container={lookup.current?.closest<HTMLElement>(".v3-root")}>
            <SheetOverlay className="z-[60] bg-black/75 motion-reduce:animate-none" />
            <SheetPanel
              aria-describedby={undefined}
              className="fixed inset-y-0 right-0 z-[61] flex h-dvh w-full flex-col sm:border-l sm:border-[var(--v3-line-strong)] bg-[var(--v3-bg-raise)] text-[var(--v3-fg)] shadow-2xl sm:max-w-[38rem] sm:rounded-l-[var(--v3-r-lg)] [scrollbar-color:var(--v3-line-strong)_var(--v3-bg-raise)] motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-right motion-safe:data-[state=open]:duration-200 motion-safe:[animation-timing-function:var(--v3-ease-out)]"
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                panelTitle.current?.focus();
                if (helpAnchor.current) document.getElementById(helpAnchor.current)?.scrollIntoView?.({ block: "start" });
              }}
              onCloseAutoFocus={(event) => { event.preventDefault(); (trigger.current ?? lookup.current?.querySelector<HTMLElement>("#consulta"))?.focus(); }}
            >
              <header className="shrink-0 border-b border-[var(--v3-line)] bg-[var(--v3-bg-sunk)] px-5 pt-4 sm:px-7">
                <div className="flex items-center justify-between gap-3">
                  <SheetTitle ref={panelTitle} tabIndex={-1} className="v3-h3 rounded focus:outline-none">{activeTopic?.label}</SheetTitle>
                  <SheetClose aria-label="Cerrar ayuda" className="grid size-11 shrink-0 place-items-center rounded-lg text-[var(--v3-fg)] hover:bg-[var(--v3-brand-wash)] focus-visible:outline focus-visible:outline-[var(--v3-brand-soft)]"><X size={20} aria-hidden /></SheetClose>
                </div>
                <nav aria-label="Secciones de ayuda" className="grid grid-cols-3 gap-1 pb-2 pt-2">
                  {helpTopics.map(({ id, label }) => (
                    <button key={id} type="button" aria-current={topic === id ? "true" : undefined}
                      onClick={() => { setTopic(id); if (reader.current) reader.current.scrollTop = 0; }}
                      className="min-h-11 rounded-[var(--v3-r-md)] px-1.5 py-1 text-sm font-semibold leading-tight sm:px-3 text-[var(--v3-fg-soft)] hover:text-[var(--v3-brand-soft)] focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-[var(--v3-brand-soft)] aria-[current=true]:bg-[var(--v3-brand-wash)] aria-[current=true]:text-[var(--v3-brand-soft)]">{label}</button>
                  ))}
                </nav>
              </header>
              <div ref={reader} role="region" aria-label="Contenido de ayuda" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 text-base leading-[1.65] text-[var(--v3-fg-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--v3-brand-soft)] sm:px-7 sm:py-8">
                {topic === "guia-dte" && <GuideSections panel />}
                {topic === "actualizar" && <UpdateSteps panel />}
                {topic === "preguntas" && <div className="divide-y divide-[var(--v3-line)]">
                  {siiFaqs.map(({ question, answer }) => <details key={question} className="group">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded py-3 font-bold text-[var(--v3-fg)] focus-visible:outline focus-visible:outline-[var(--v3-brand-soft)] [&::-webkit-details-marker]:hidden">{question}<ChevronDown size={17} aria-hidden className="shrink-0 text-[var(--v3-brand-soft)] group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-150" /></summary>
                    <p className="pb-4 text-[var(--v3-fg-soft)]">{answer}</p>
                  </details>)}
                </div>}
              </div>
            </SheetPanel>
          </SheetPortal>
        </Sheet>
        <div hidden={interactive} className="mt-6 rounded-[var(--v3-r-lg)] bg-[var(--v3-paper)] px-5 text-[var(--v3-paper-ink)] sm:px-8">
          <article aria-labelledby="guia-dte" className="mx-auto max-w-[70ch] space-y-9 py-10 text-base leading-[1.65] sm:py-16">
            <header className="border-b border-[var(--app-border)] pb-5">
              <h2 id="guia-dte" className="scroll-mt-28 text-balance text-3xl font-bold tracking-[-0.03em] sm:text-[2.375rem]">Guía de recepción de facturas electrónicas</h2>
              <p className="mt-3 text-sm text-[var(--app-secondary)]">Equipo editorial de Ruka · <time dateTime="2026-12-15">15 de diciembre de 2026</time></p>
            </header>
            <GuideSections />
            <details id="actualizar" className="group scroll-mt-28 rounded-xl border border-[var(--app-border)] px-5 sm:px-6">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 rounded text-lg font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--v3-brand)] [&::-webkit-details-marker]:hidden">Cómo cambiar el correo de intercambio en el SII <ChevronDown size={18} aria-hidden className="shrink-0 text-[var(--app-primary-dark)] motion-safe:transition-transform motion-safe:duration-150 group-open:rotate-180" /></summary>
              <UpdateSteps />
            </details>
          </article>
          <div id="preguntas" className="scroll-mt-28"><ToolQuestions faqs={siiFaqs} title="Preguntas sobre la casilla de intercambio DTE" returnTo="#consulta" returnLabel="Volver a la consulta ↑" /></div>
        </div>
        <aside id="probar-ruka" aria-labelledby="sii-try-ruka" className="mt-12 grid items-center gap-6 rounded-[var(--v3-r-lg)] border border-[var(--v3-line-strong)] bg-[var(--v3-bg-raise)] p-6 sm:p-8 md:grid-cols-[1fr_auto]">
          <div>
            <h2 id="sii-try-ruka" className="v3-h3 text-balance">Audita tus compras a partir del XML</h2>
            <p className="v3-body mt-3 max-w-xl">Ruka registra tus compras y te ayuda a revisar los documentos recibidos antes de pagar.</p>
          </div>
          <a href="https://onboarding.ruka.ai/selfonboarding?objective=purchases&stage=explore"
            data-v3-cta className="v3-btn justify-self-stretch md:justify-self-end"
            onClick={(event) => trackV3Exit(event, "v3_cta_click", { cta_location: "sii_exchange_close", cta_target: "selfonboarding", objective: "purchases" })}>
            Probar Ruka <ArrowRight aria-hidden className="v3-btn__icon" strokeWidth={2.25} />
          </a>
        </aside>
      </div>
    </div>
  </V3PageShell>;
}
