import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Files,
  FileCheck2,
  FilePenLine,
  FolderOpen,
  Settings2,
  Search,
  Building2,
} from "lucide-react";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import {
  V3Flow,
  V3Outcomes,
  V3PageFaq,
  V3PageHero,
  V3PaperBand,
  V3Practice,
  V3Related,
} from "@/components/v3/marketing/V3ProductPage";
import { V3Close } from "@/components/v3/sections/V3Close";
import { organizationId } from "@/utils/structuredData";
import { billingContent } from "@/content/billingContent";
import { BillingDocumentGuide } from "@/components/resources/BillingDocumentGuide";
import { BillingStatusGuide } from "@/components/resources/BillingStatusGuide";
import { BillingPreparation } from "@/components/resources/BillingPreparation";
import { BillingCapture } from "@/components/resources/BillingCapture";
import { BillingTeamwork } from "@/components/resources/BillingTeamwork";

const textLink =
  "inline-flex min-h-11 items-center gap-2 font-semibold text-[#424ec0] underline-offset-4 hover:underline focus-visible:outline-primary";
const heading =
  "text-3xl font-semibold leading-[1.12] tracking-[-.035em] sm:text-5xl";
const journey = [
  { label: "Configura", detail: "Tu empresa y sus permisos", icon: Settings2 },
  {
    label: "Prepara",
    detail: "Receptor, catálogo e importes",
    icon: FilePenLine,
  },
  { label: "Emite", detail: "Envío y consulta de estado", icon: FileCheck2 },
  { label: "Encuentra", detail: "XML, PDF y referencias", icon: FolderOpen },
];

function BillingOperations() {
  return (
    <section
      id="gestion"
      aria-labelledby="billing-management-title"
      className="scroll-mt-28 px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <header className="max-w-3xl">
          <h2 id="billing-management-title" className={heading}>
            Tu trabajo no termina al emitir.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#586176]">
            Después toca encontrar documentos, preparar nuevas ventas y revisar
            el mes. La información sigue contigo.
          </p>
        </header>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
          <div className="rounded-2xl bg-[#eef0ff] p-5 sm:p-8">
            <h3 className="mb-3 text-2xl font-semibold tracking-tight">
              Un período, con el detalle a mano.
            </h3>
            <p className="mb-6 leading-7 text-[#505b70]">
              Consulta compras y ventas. Distingue los importes, revisa las
              notas de crédito y vuelve al documento cuando algo no cuadra.
            </p>
            <BillingCapture kind="book" />
            <Link
              to="/ayuda/preparar-cierre-contable"
              className={`${textLink} mt-5`}
            >
              Preparar el cierre del mes{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-8 lg:py-3">
            {[
              {
                icon: Search,
                title: "Encuentra esa factura.",
                text: "Busca por receptor o folio. Consulta su estado y recupera el XML o PDF sin reconstruir el historial de la venta.",
              },
              {
                icon: Files,
                title: "Prepara varias. Revisa cada una.",
                text: "La facturación por lote permite trabajar con varios documentos y revisión previa. Comprueba los resultados individualmente.",
              },
              {
                icon: Building2,
                title: "Cada empresa, por separado.",
                text: "Trabaja en el contexto de la empresa activa, con sus permisos y configuración. No mezcles documentos de distintos emisores.",
              },
            ].map((item) => (
              <article key={item.title} className="flex items-start gap-4">
                <item.icon
                  size={22}
                  strokeWidth={1.5}
                  className="mt-1 shrink-0 text-[#424ec0]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-3 leading-7 text-[#586176]">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="mt-12 border-t border-[#dce2ed] pt-9">
          <h3 className="text-2xl font-semibold tracking-tight">
            Y para el trabajo contable.
          </h3>
          <p className="mt-3 max-w-3xl leading-7 text-[#586176]">
            Reúne las fuentes del período, revisa informes y prepara el cierre.
            Confirmamos contigo los módulos que necesita tu empresa.
          </p>
          <dl className="mt-7 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="font-semibold">Cartolas importadas</dt>
              <dd className="mt-2 text-sm leading-7 text-[#586176]">
                Conciliación a partir de los movimientos que importas. No
                implica una conexión automática con todos los bancos.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Honorarios recibidos</dt>
              <dd className="mt-2 text-sm leading-7 text-[#586176]">
                Revisión de honorarios y registro de sus pagos. Registrar un
                pago no mueve dinero ni emite una boleta de honorarios.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Borrador F29</dt>
              <dd className="mt-2 text-sm leading-7 text-[#586176]">
                Una preparación revisable, con fuentes y ajustes. No es una
                declaración presentada ni reemplaza la revisión tributaria.
              </dd>
            </div>
          </dl>
          <Link
            to="/guias/compras/clasificacion-compras-entrega-contable"
            className={`${textLink} mt-5`}
          >
            Organizar la entrega a contabilidad{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function BillingFit() {
  return (
    <section
      aria-labelledby="billing-fit-title"
      className="px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <h2 id="billing-fit-title" className={heading}>
          Facturar y registrar compras no son lo mismo.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-[#586176]">
          Ruka puede acompañar ambos trabajos. Parte por el documento y por
          quién lo emite.
        </p>
        <div className="mt-9 grid gap-8 md:grid-cols-2 md:gap-12">
          <article className="border-t border-[#dce2ed] pt-6">
            <h3 className="text-2xl font-semibold tracking-tight">
              Tu empresa emite.
            </h3>
            <p className="mt-3 leading-7 text-[#586176]">
              Vendes un producto o servicio y necesitas preparar el
              documento para tu cliente. Ese es el trabajo de la facturación de Ruka.
            </p>
            <a href="#preparar" className={`${textLink} mt-4`}>
              Preparar mi facturación{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </article>
          <article className="border-t border-[#dce2ed] pt-6">
            <h3 className="text-2xl font-semibold tracking-tight">
              Tu proveedor emite.
            </h3>
            <p className="mt-3 leading-7 text-[#586176]">
              Recibes una factura y necesitas leer sus líneas, revisar la
              compra y llevar los datos a tus sistemas. Ese es el registro
              de compras.
            </p>
            <Link
              to="/productos/registro-de-compras"
              className={`${textLink} mt-4`}
            >
              Ver registro de compras{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </article>
        </div>
        <aside className="mt-9 flex flex-col items-start gap-4 rounded-xl bg-[#f7f8fc] p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-7 text-[#586176]">
            <strong className="text-[#171827]">
              ¿Estás integrando tu propio sistema?
            </strong>{" "}
            La API pública documentada permite consultar compras y recibir
            eventos. No es una API de emisión.
          </p>
          <Link
            to="/desarrolladores"
            className={`${textLink} shrink-0 text-sm`}
          >
            Ver API de compras <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </section>
  );
}

/** «En esta página» of the billing page. */
const ANCHORS = [
  { id: "documentos", label: "Documentos" },
  { id: "equipo", label: "Catálogo y equipo" },
  { id: "como-funciona", label: "Cómo funciona" },
  { id: "gestion", label: "Gestión contable" },
  { id: "preguntas", label: "Preguntas" },
] as const;

/**
 * Facturación electrónica in the landing's language: the billing scene under its light, how a document goes from
 * draft to SII, and the guides of the product on the paper band. Every action opens the self-onboarding.
 */
export default function FacturacionElectronica() {
  const content = billingContent;
  const url = `https://www.ruka.ai${content.path}`;
  return (
    <V3PageShell
      pageLinks={ANCHORS}
      seo={
        <MarketingSeo
          path={content.path}
          title={content.title}
          description={content.description}
          name={content.name}
          faqs={content.faqs}
          primaryEntity={{
            "@type": "Service",
            "@id": `${url}#service`,
            name: content.name,
            url,
            description: content.description,
            serviceType: content.name,
            category: "Facturación electrónica y gestión contable",
            provider: { "@id": organizationId },
            areaServed: { "@type": "Country", name: "Chile", identifier: "CL" },
          }}
        />
      }
    >
      <V3PageHero
        name={content.name}
        h1={content.h1}
        h1Accent={content.h1Accent}
        lead={content.lead}
        scene={content.scene}
        offer="short"
        note="Hasta 60 ítems por factura · Roles y permisos por empresa"
        more={{ href: "#documentos", label: "Explorar documentos" }}
      />
      <V3Outcomes items={content.outcomes} label={`Resultados de ${content.name}`} />
      <V3PaperBand id="guia" label="Documentos, catálogo y equipo">
        <BillingDocumentGuide />
        <BillingTeamwork />
      </V3PaperBand>
      <V3Flow
        title="Del primer borrador al documento que necesitas."
        lead="Usa tu catálogo, revisa los importes y comprueba el resultado. Cada parte tiene su lugar."
        steps={content.flow}
        stepPrefix="facturacion-paso"
        before={
          <nav aria-label="Recorrido de facturación" className="v3-mkt-steps">
            {journey.map((item, index) => (
              <a key={item.label} href={`#facturacion-paso-${index + 1}`} className="v3-mkt-steps__link">
                <item.icon size={20} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  <strong>{item.label}</strong>
                  <span>{item.detail}</span>
                </span>
              </a>
            ))}
          </nav>
        }
      />
      <V3PaperBand id="estados" label="Estados y gestión">
        <section aria-label="Estados de un documento" className="px-5 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <BillingStatusGuide />
          </div>
        </section>
        <BillingOperations />
        <BillingPreparation />
        <BillingFit />
      </V3PaperBand>
      <V3Practice promise={content.promise} needs={content.needs} limit={content.limit} />
      <V3Related current={content.path} />
      <V3PageFaq
        faqs={content.faqs}
        title="Antes de empezar a facturar."
        lead="Respuestas sobre documentos, acceso y alcance. Si tu caso es distinto, lo revisamos contigo."
      />
      <V3Close />
    </V3PageShell>
  );
}
