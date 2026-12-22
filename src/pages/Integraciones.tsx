import { useMemo, useState } from "react";
import { ArrowRight, Database, FileText, Landmark, Plug, Search, Store, X, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import integrationGuides from "@/content/integrationGuides.json";
import { cn } from "@/lib/utils";

type Family = "Documentos" | "Gestión" | "Ventas" | "Fuentes propias";
type Integration = { name: string; family: Family; logo?: string; detail: string; Icon?: LucideIcon };

const integrations: readonly Integration[] = [
  { name: "SII", family: "Documentos", logo: "/integrations/sii.jpg", detail: "Documentos tributarios" },
  { name: "Ingefactura", family: "Documentos", logo: "/integrations/ingefactura.png", detail: "Facturación electrónica" },
  { name: "eBill", family: "Documentos", logo: "/integrations/ebill.png", detail: "Facturación electrónica" },
  { name: "iDTECloud", family: "Documentos", logo: "/integrations/idtecloud.png", detail: "Documentos electrónicos" },
  { name: "DTEiGlobal", family: "Documentos", logo: "/integrations/dteiglobal.png", detail: "Documentos electrónicos" },
  { name: "Facturacion.cl", family: "Documentos", logo: "/integrations/facturacion.png", detail: "Facturación electrónica" },
  { name: "Defontana", family: "Gestión", logo: "/integrations/defontana.svg", detail: "ERP y gestión" },
  { name: "Nubox", family: "Gestión", logo: "/integrations/nubox.svg", detail: "Contabilidad y gestión" },
  { name: "Chipax", family: "Gestión", logo: "/integrations/chipax.png", detail: "Finanzas y caja" },
  { name: "KAME", family: "Gestión", logo: "/integrations/kame.png", detail: "ERP y operación" },
  { name: "SAP", family: "Gestión", logo: "/integrations/sap.svg", detail: "ERP empresarial" },
  { name: "Bancos", family: "Gestión", detail: "Cartolas y movimientos", Icon: Landmark },
  { name: "Toteat", family: "Ventas", logo: "/integrations/toteat.svg", detail: "POS y restaurantes" },
  { name: "Fudo", family: "Ventas", logo: "/integrations/fudo.svg", detail: "POS y restaurantes" },
  { name: "Justo", family: "Ventas", logo: "/integrations/justo.svg", detail: "Ventas y despacho" },
  { name: "Bsale", family: "Ventas", logo: "/integrations/bsale.png", detail: "Ventas e inventario" },
  { name: "Excel", family: "Fuentes propias", detail: "Planillas operativas", Icon: FileText },
  { name: "CSV", family: "Fuentes propias", detail: "Exportaciones", Icon: FileText },
  { name: "XML", family: "Fuentes propias", detail: "Documentos estructurados", Icon: FileText },
  { name: "PDF", family: "Fuentes propias", detail: "Documentos y respaldos", Icon: FileText },
  { name: "Correo", family: "Fuentes propias", detail: "Bandejas operativas", Icon: FileText },
  { name: "API", family: "Fuentes propias", detail: "Servicios conectados", Icon: Plug },
  { name: "Sistema propio", family: "Fuentes propias", detail: "Desarrollos internos", Icon: Database },
] as const;

const families: readonly { name: Family; description: string; Icon: LucideIcon }[] = [
  { name: "Documentos", description: "Facturación y documentos tributarios", Icon: FileText },
  { name: "Gestión", description: "ERP, contabilidad, finanzas y bancos", Icon: Database },
  { name: "Ventas", description: "POS, ecommerce y canales de venta", Icon: Store },
  { name: "Fuentes propias", description: "Archivos, APIs y sistemas internos", Icon: Plug },
];

const faqs = [
  { question: "¿Qué pasa si mi sistema no aparece?", answer: "Que no esté listado no significa que no podamos conectarlo. Revisamos el acceso disponible y la información que necesita el proceso." },
  { question: "¿Ruka necesita reemplazar alguno de mis sistemas?", answer: "No. Ruka está diseñada para trabajar sobre las herramientas que ya usa tu empresa." },
  { question: "¿Una integración permite leer y escribir información?", answer: "Depende del sistema, sus permisos y el proceso acordado. Antes de implementar definimos exactamente qué información se lee y qué acciones puede ejecutar Ruka." },
] as const;

/** The iDTECloud wordmark is half white: it is the one logo that needs the ink instead of the light tile. */
const inkLogos = new Set(["iDTECloud"]);

/** A system of the catalog. With a published guide, the whole card opens it. */
function IntegrationCard({ item }: { item: Integration }) {
  const { Icon, logo } = item;
  const guide = integrationGuides.find((entry) => entry.name === item.name);
  return (
    <V3Card as="li" className={cn("relative !flex items-center gap-3.5 !p-4", guide && "v3-card--link focus-within:!border-v3-accent")}>
      {logo ? (
        <span className={cn("v3-tile h-16 w-24 !px-2.5 shrink-0", inkLogos.has(item.name) ? "border border-v3-line !bg-v3-sunk" : "!bg-white")}>
          <img src={logo} alt={`Logo de ${item.name}`} className="max-h-9 max-w-full object-contain" loading="lazy" />
        </span>
      ) : Icon ? (
        <span className="grid h-16 w-24 shrink-0 place-items-center rounded-v3-sm bg-v3-wash text-v3-accent">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="block font-semibold text-v3-fg">{item.name}</span>
        <span className="mt-0.5 block text-sm leading-snug text-v3-muted">{item.detail}</span>
        {guide && (
          <Link to={`/integraciones/${guide.slug}`} className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-v3-accent after:absolute after:inset-0 after:rounded-v3-lg after:content-['']">
            <span>
              Ver alcance y requisitos <span className="sr-only">de {item.name}</span>
            </span>
            <ArrowRight size={14} className="shrink-0" aria-hidden="true" />
          </Link>
        )}
      </span>
    </V3Card>
  );
}

export default function Integraciones() {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLocaleLowerCase("es");
  const groups = useMemo(() => families.map((family) => ({
    ...family,
    items: integrations.filter((integration) => integration.family === family.name && `${integration.name} ${integration.detail}`.toLocaleLowerCase("es").includes(normalized)),
  })).filter((family) => family.items.length), [normalized]);

  return (
    <V3PageShell
      stickyAction={false}
      seo={
          <MarketingSeo
          path="/integraciones"
          name="Integraciones"
          title="Integraciones de Ruka | ERP, POS, SII y más"
          description="Ruka trabaja con SII, ERP, sistemas contables, POS, bancos, archivos y sistemas propios para automatizar procesos sin reemplazar tus herramientas."
          faqs={faqs}
          primaryEntity={{
            "@type": "ItemList",
            "@id": "https://www.ruka.ai/integraciones#catalogo",
            name: "Sistemas y fuentes con los que trabaja Ruka",
            numberOfItems: integrations.length,
            itemListElement: integrations.map((integration, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "Thing",
                name: integration.name,
                description: integration.detail,
              },
            })),
          }}
        />
      }
    >
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Integraciones" />}
            title="Trabajamos donde ya vive tu operación."
            lead="Sistemas de gestión, facturadores, POS, bancos, archivos o desarrollos propios. Conectamos lo que Ruka necesita sin pedirte que cambies los sistemas que ya usas."
          >
            <div className="relative mt-8 w-full max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-v3-accent" aria-hidden="true" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="v3-input !min-h-14 !pl-12 !pr-14" placeholder="Busca SII, SAP, Toteat..." aria-label="Buscar una integración" />
              {query ? (
                <button type="button" onClick={() => setQuery("")} className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-v3-md text-v3-soft transition-colors hover:bg-v3-wash hover:text-v3-fg" aria-label="Limpiar búsqueda">
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </V3PageHead>

          <section aria-live="polite">
            {groups.length ? (
              groups.map(({ name, description, Icon, items }) => (
                <section key={name} className="grid gap-6 border-t border-v3-line py-10 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-10 lg:py-12">
                  <div>
                    <h2 className="v3-h3 flex items-center gap-3">
                      <Icon className="h-5 w-5 shrink-0 text-v3-accent" aria-hidden="true" />
                      {name}
                    </h2>
                    <p className="v3-small mt-2 max-w-[34ch] text-v3-muted">{description}</p>
                  </div>
                  <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {items.map((item) => (
                      <IntegrationCard key={item.name} item={item} />
                    ))}
                  </ul>
                </section>
              ))
            ) : (
              <V3Card variant="dashed" className="grid justify-items-center !py-14 text-center">
                <p className="v3-h3 max-w-full [overflow-wrap:anywhere]">No encontramos “{query}” en el catálogo.</p>
                <p className="v3-body mt-3 max-w-xl">Probablemente también podamos conectarlo. Revisamos contigo cómo acceder a su información.</p>
                <V3ButtonLink to="/register" className="mt-7">
                  Cuéntanos qué sistema usas
                </V3ButtonLink>
              </V3Card>
            )}
          </section>

          <section className="v3-block !mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <p className="v3-page-head__eyebrow">Cómo conectamos</p>
              <h2 className="v3-h2">La integración empieza por el proceso.</h2>
              <p className="v3-body mt-5">No conectamos herramientas por acumular logos. Definimos qué información necesita Ruka y qué debe hacer con ella.</p>
              <V3TextLink to="/desarrolladores" className="mt-4">
                ¿Construyes tu propia integración? Explora la API
              </V3TextLink>
            </div>
            <ol className="self-center">
              {["Muéstranos el trabajo manual", "Revisamos fuentes y accesos", "Conectamos el flujo necesario"].map((step, index) => (
                <li key={step} className="flex items-baseline gap-5 border-b border-v3-line py-6 first:pt-0 last:border-b-0 last:pb-0 sm:gap-8">
                  <span className="v3-num text-sm font-semibold text-v3-accent">0{index + 1}</span>
                  <p className="v3-h3">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="v3-block grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <h2 className="v3-h2">Preguntas sobre conexiones.</h2>
            <div className="v3-disclosures self-start">
              {faqs.map((faq) => (
                <V3Disclosure key={faq.question} summary={faq.question}>
                  <p>{faq.answer}</p>
                </V3Disclosure>
              ))}
            </div>
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}
