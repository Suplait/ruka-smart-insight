import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3Card } from "@/components/v3/ds/V3Surface";
import {
  ArrowRight,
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
  V3Band,
  V3Flow,
  V3Outcomes,
  V3PageFaq,
  V3PageHero,
  V3Practice,
  V3Related,
  V3Resources,
} from "@/components/v3/marketing/V3ProductPage";
import { V3Close } from "@/components/v3/sections/V3Close";
import { organizationId } from "@/utils/structuredData";
import { billingContent } from "@/content/billingContent";
import { BillingDocumentGuide } from "@/components/resources/BillingDocumentGuide";
import { BillingStatusGuide } from "@/components/resources/BillingStatusGuide";
import { BillingPreparation } from "@/components/resources/BillingPreparation";
import { BillingCapture } from "@/components/resources/BillingCapture";
import { BillingTeamwork } from "@/components/resources/BillingTeamwork";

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
      className="v3-section"
    >
      <div className="v3-container">
        <header className="v3-section__head">
          <h2 id="billing-management-title" className="v3-h2">
            Tu trabajo no termina al emitir.
          </h2>
          <p className="v3-lead v3-section__lead">
            Después toca encontrar documentos, preparar nuevas ventas y revisar
            el mes. La información sigue contigo.
          </p>
        </header>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_.8fr] lg:gap-16">
          <V3Card variant="panel">
            <h3 className="v3-h3">
              Un período, con el detalle a mano.
            </h3>
            <p className="v3-body mb-6 mt-3">
              Consulta compras y ventas. Distingue los importes, revisa las
              notas de crédito y vuelve al documento cuando algo no cuadra.
            </p>
            <BillingCapture kind="book" />
            <V3TextLink
              to="/ayuda/preparar-cierre-contable"
              className="mt-5"
            >
              Preparar el cierre del mes
            </V3TextLink>
          </V3Card>
          <div className="divide-y divide-v3-line self-center">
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
              <article key={item.title} className="flex items-start gap-4 py-7 first:pt-0 last:pb-0">
                <item.icon
                  size={22}
                  strokeWidth={1.5}
                  className="mt-1 shrink-0 text-v3-accent"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="v3-h3">
                    {item.title}
                  </h3>
                  <p className="v3-body mt-3">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="v3-block">
          <h3 className="v3-h3">
            Y para el trabajo contable.
          </h3>
          <p className="v3-body mt-3">
            Reúne las fuentes del período, revisa informes y prepara el cierre.
            Confirmamos contigo los módulos que necesita tu empresa.
          </p>
          <dl className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="v3-card md:!p-6">
              <dt className="font-semibold">Cartolas importadas</dt>
              <dd className="mt-2 text-sm leading-6 text-v3-soft">
                Conciliación a partir de los movimientos que importas. No
                implica una conexión automática con todos los bancos.
              </dd>
            </div>
            <div className="v3-card md:!p-6">
              <dt className="font-semibold">Honorarios recibidos</dt>
              <dd className="mt-2 text-sm leading-6 text-v3-soft">
                Revisión de honorarios y registro de sus pagos. Registrar un
                pago no mueve dinero ni emite una boleta de honorarios.
              </dd>
            </div>
            <div className="v3-card md:!p-6">
              <dt className="font-semibold">Borrador F29</dt>
              <dd className="mt-2 text-sm leading-6 text-v3-soft">
                Una preparación revisable, con fuentes y ajustes. No es una
                declaración presentada ni reemplaza la revisión tributaria.
              </dd>
            </div>
          </dl>
          <V3TextLink
            to="/guias/compras/clasificacion-compras-entrega-contable"
            className="mt-5"
          >
            Organizar la entrega a contabilidad
          </V3TextLink>
        </div>
      </div>
    </section>
  );
}

function BillingFit() {
  return (
    <section
      aria-labelledby="billing-fit-title"
      className="v3-section"
    >
      <div className="v3-container">
        <header className="v3-section__head">
          <h2 id="billing-fit-title" className="v3-h2">
            Facturar y registrar compras no son lo mismo.
          </h2>
          <p className="v3-lead v3-section__lead">
            Ruka puede acompañar ambos trabajos. Parte por el documento y por
            quién lo emite.
          </p>
        </header>
        <div className="grid gap-4 md:grid-cols-2">
          <V3Card as="article">
            <h3 className="v3-h3">
              Tu empresa emite.
            </h3>
            <p className="v3-body mt-3">
              Vendes un producto o servicio y necesitas preparar el
              documento para tu cliente. Ese es el trabajo de la facturación de Ruka.
            </p>
            <a href="#preparar" className="v3-text-link mt-4">
              Preparar mi facturación{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </V3Card>
          <V3Card as="article">
            <h3 className="v3-h3">
              Tu proveedor emite.
            </h3>
            <p className="v3-body mt-3">
              Recibes una factura y necesitas leer sus líneas, revisar la
              compra y llevar los datos a tus sistemas. Ese es el registro
              de compras.
            </p>
            <V3TextLink
              to="/productos/registro-de-compras"
              className="mt-4"
            >
              Ver registro de compras
            </V3TextLink>
          </V3Card>
        </div>
        <aside className="v3-card v3-card--dashed mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between md:!p-6">
          <p className="max-w-2xl text-sm leading-6 text-v3-soft">
            <strong className="font-semibold text-v3-fg">
              ¿Estás integrando tu propio sistema?
            </strong>{" "}
            La API pública documentada permite consultar compras y recibir
            eventos. No es una API de emisión.
          </p>
          <V3TextLink
            to="/desarrolladores"
            className="shrink-0 text-sm"
          >
            Ver API de compras
          </V3TextLink>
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
 * draft to SII, and the guides of the product. Every action opens the self-onboarding.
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
      <V3Band id="guia" label="Documentos, catálogo y equipo">
        <BillingDocumentGuide />
        <BillingTeamwork />
      </V3Band>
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
      <V3Band id="estados" label="Estados y gestión">
        <section aria-label="Estados de un documento" className="v3-section">
          <div className="v3-container">
            <BillingStatusGuide />
          </div>
        </section>
        <BillingOperations />
        <BillingPreparation />
        <BillingFit />
      </V3Band>
      <V3Practice promise={content.promise} needs={content.needs} limit={content.limit} />
      <V3Resources path={content.path} />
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
