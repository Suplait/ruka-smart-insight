import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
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

export default function SiiExchangeLookupTool() {
  const { pathname, search } = useLocation();
  if (pathname.replace(/\/$/, "") === "/herramientas/correo-tributario-sii") {
    return <Navigate replace to={siiExchangePath + search} />;
  }

  return <>
    <MarketingSeo path={siiExchangePath} title={siiExchangeTitle} description={siiExchangeDescription}
      name={heading} primaryEntity={toolSchema} faqs={siiFaqs} />
    <Helmet><meta name="referrer" content="no-referrer" /><link rel="icon" type="image/svg+xml" href="/sii-exchange.svg" /><link rel="manifest" href="/sii-exchange.webmanifest" /></Helmet>
    <a href="#consulta" className="sr-only z-[100] rounded bg-background p-4 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Saltar a la consulta</a>
    <Navbar />
    <main data-sii-exchange className="min-h-screen bg-background text-foreground [@media(prefers-color-scheme:dark)]:[--background:224_28%_12%] [@media(prefers-color-scheme:dark)]:[--foreground:220_25%_95%] [@media(prefers-color-scheme:dark)]:[--card:224_25%_16%] [@media(prefers-color-scheme:dark)]:[--card-foreground:220_25%_95%] [@media(prefers-color-scheme:dark)]:[--muted:224_25%_20%] [@media(prefers-color-scheme:dark)]:[--muted-foreground:220_18%_77%] [@media(prefers-color-scheme:dark)]:[--border:224_17%_32%] [@media(prefers-color-scheme:dark)]:[--input:224_17%_45%]">
      <div className="border-b border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-24 sm:px-8 sm:pb-16 sm:pt-28">
          <nav aria-label="Migas de pan" className="mb-7 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <Link className="py-2 underline-offset-4 hover:underline" to="/">Inicio</Link><ChevronRight size={14} aria-hidden />
            <Link className="py-2 underline-offset-4 hover:underline" to="/recursos">Recursos</Link><ChevronRight size={14} aria-hidden />
            <span aria-current="page">Correo de intercambio SII</span>
          </nav>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:gap-14">
            <header className="lg:pt-2">
              <h1 id="consulta" tabIndex={-1} className="scroll-mt-24 text-balance text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">{heading}</h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">Ingresa el RUT para encontrar la casilla donde debes enviar el XML de una factura electrónica en Chile.</p>
              <p className="mt-4 text-sm text-muted-foreground">Consulta gratuita, sin registro.</p>
              <noscript><p className="mt-4 text-sm">Activa JavaScript para consultar por RUT.</p></noscript>
            </header>
            <LookupForm />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <article aria-labelledby="guia-dte" className="mx-auto max-w-[70ch] space-y-10 py-12 text-base leading-7 sm:py-16">
          <header>
            <h2 id="guia-dte" className="text-balance text-3xl font-semibold tracking-tight">Guía de recepción de facturas electrónicas</h2>
            <p className="mt-3 text-sm text-muted-foreground">Equipo editorial de Ruka · <time dateTime="2026-12-15">15 de diciembre de 2026</time></p>
          </header>
          {siiGuide.map(({ title, paragraphs }, index) => <section key={title} className="space-y-4">
            <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {index === 0 && <dl className="divide-y divide-border rounded-xl border border-border px-4 sm:px-5">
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
          <details id="actualizar" className="rounded-xl border border-border p-5">
            <summary className="cursor-pointer rounded text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">Cómo cambiar el correo de intercambio en el SII</summary>
            <ol className="mt-4 list-decimal space-y-4 pl-5">
              {siiSteps.map(({ name, text }, index) => <li key={name} id={`paso-${index + 1}`}>
                <h3 className="font-semibold">{name}</h3><p>{text}</p>
              </li>)}
            </ol>
          </details>
        </article>
        <ToolQuestions faqs={siiFaqs} title="Preguntas sobre la casilla de intercambio DTE" returnTo="#consulta" returnLabel="Volver a la consulta ↑" />
        <aside className="mt-14 rounded-2xl bg-muted p-6 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">Audita tus compras a partir del XML</h2>
          <p className="mt-3 max-w-2xl leading-7 text-foreground">Ruka registra tus compras y te ayuda a revisar los documentos recibidos antes de pagar.</p>
          <Link to="/register" className={buttonVariants({ className: "mt-5 gap-2 bg-[#424ec0] hover:bg-[#3542a5]" })}>Probar Ruka <ArrowRight size={16} aria-hidden /></Link>
        </aside>
      </div>
    </main>
    <Footer />
  </>;
}
