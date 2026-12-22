import { useState } from "react";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { ApiExplorer } from "@/components/resources/ApiExplorer";
import { ApiPaths, ApiStart } from "@/components/resources/ApiPaths";
import { ApiErrorGuide, ApiReadiness } from "@/components/resources/ApiReadiness";
import { ApiDeliveryGuide } from "@/components/resources/ApiDeliveryGuide";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { apiCatalog, developerFaqs } from "@/content/developerExperience";

const reference = apiCatalog.reference;
const heading = "Tus datos operativos. En lo que quieras construir.";
const description = "API de Ruka para consultar facturas y líneas de compra, integrar tu ERP y recibir webhooks. Explora endpoints, ejemplos cURL y Node.js, permisos y paginación.";
const chip = "rounded-v3-sm bg-v3-wash px-3 py-2 text-v3-fg";
const pageLinks = [
  { id: "guias-api", label: "Qué construir" },
  { id: "explorar-api", label: "Operaciones" },
  { id: "contrato", label: "Datos y paginación" },
  { id: "webhooks", label: "Webhooks" },
  { id: "errores", label: "Errores" },
  { id: "antes-de-produccion", label: "Pauta de integración" },
  { id: "preguntas", label: "FAQ" },
] as const;
const contractNotes = [
  ["Precisión, unidades y valores que faltan", "Los importes y cantidades pueden llegar como strings decimales. Conserva su precisión y trata null como información desconocida, no como cero. cost_center_allocations no multiplica la línea original: no sumes su importe y sus repartos dos veces."],
  ["Notas de crédito y débito", "include_credit_notes=true incorpora DTE 61 y 56 con sus montos originales, sin invertir el signo automáticamente. Define el tratamiento por tipo de documento antes de sumar; no restes una nota dos veces."],
  ["El documento correcto para cada uso", "purchase_documents usa folio, dte_type y vendor_tax_id. Conserva ceros iniciales del folio y agrega company_id si hay ambigüedad. JSON representa el XML almacenado; XML entrega ese archivo; PDF es una representación generada por Ruka, no el original del proveedor."],
  ["Claves, identidades y migraciones", "Una clave solo permite consultar el alcance de su cuenta. No asumas que los IDs de una integración anterior coinciden con V3. Comprueba equivalencias, permisos y empresas antes de migrar. No expongas la clave en un frontend."],
] as const;

export default function Developers() {
  const [operationId, setOperationId] = useState("v1-purchase-lines");
  return <V3PageShell
    stickyAction={false}
    pageLinks={pageLinks}
    seo={<MarketingSeo path="/desarrolladores" title="API de Ruka: compras, documentos y webhooks | Ruka" name={heading} description={description} faqs={developerFaqs} />}
  >
    <div id="contenido" className="v3-page">
      <div className="v3-container">
        <V3PageHead
          className="!mb-10"
          trail={<V3Trail parents={[{ label: "Ruka", to: "/" }, { label: "Recursos", to: "/recursos" }]} current="Desarrolladores" />}
          title={<>Tus datos operativos. <em className="v3-accent">En lo que quieras construir.</em></>}
          lead="Lleva tus compras a un dashboard, conecta tu ERP o recibe cambios en tus propios sistemas."
          actions={<>
            <a href="#explorar-api" className="v3-btn">Explorar la API <ArrowRight className="v3-btn__icon" strokeWidth={2.25} aria-hidden="true" /></a>
            <a href={reference} className="v3-text-link">Referencia completa <ArrowUpRight size={17} aria-hidden="true" /></a>
          </>}
          aside={<ApiStart />}
        >
          <p className="v3-small mt-6 max-w-lg text-v3-muted">Facturas, líneas de compra, clasificaciones y documentos. Datos para tu código, no otra planilla que mantener.</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[13px] text-v3-soft"><li>HTTP / v1</li><li>Bearer auth</li><li>OpenAPI 3.1</li></ul>
        </V3PageHead>
        <nav aria-label="En esta página" className="flex flex-wrap gap-x-7 border-y border-v3-line py-2 text-sm">
          {pageLinks.map(({ id, label }) => <a key={id} href={`#${id}`} className="v3-text-link">{label}</a>)}
        </nav>

        <ApiPaths onSelect={setOperationId} />
        <ApiExplorer selectedId={operationId} onSelect={setOperationId} />

        <section id="contrato" className="v3-block" aria-labelledby="contract-title">
          <h2 id="contract-title" className="v3-h2">Una integración confiable empieza por leer bien los datos.</h2>
          <p className="v3-body mt-5">No todos los reportes se recorren igual. Elige la ruta según la tarea y conserva sus filtros durante toda la extracción.</p>
          <div className="mt-10 grid gap-4 lg:grid-cols-2 lg:gap-6 [&_p_code]:text-v3-fg [&_p_code]:text-[0.9em]">
            <V3Card as="article" className="flex flex-col">
              <p className="text-sm font-semibold text-v3-accent">Facturas y líneas</p>
              <h3 className="v3-h3 mt-2">Por número de página.</h3>
              <div className="my-6 flex flex-wrap items-center gap-3 font-mono text-sm"><code className={chip}>page=1</code><ArrowRight size={16} className="text-v3-muted" aria-hidden="true" /><code className={chip}>page=2</code><span className="font-[family-name:var(--v3-font)] text-v3-muted">hasta meta.total_pages</span></div>
              <p className="text-[0.9375rem] leading-7 text-v3-soft">Usa <code>issued_from</code> y <code>issued_to</code>. Ambos extremos se incluyen y su diferencia no puede superar 31 días. Continúa hasta <code>meta.total_pages</code>, con un máximo de 100 registros por página.</p>
              <p className="mb-5 mt-3 text-[0.9375rem] leading-7 text-v3-soft">En facturas, los filtros de líneas seleccionan documentos, pero mantienen el total completo de la factura. En líneas, recibes solo las que coinciden.</p>
              <V3TextLink to="/desarrolladores/guias/dashboard-costos" className="mt-auto self-start">Implementar una carga paginada</V3TextLink>
            </V3Card>
            <V3Card as="article" className="flex flex-col">
              <p className="text-sm font-semibold text-v3-accent">Libro de compras</p>
              <h3 className="v3-h3 mt-2">Por cursor de continuación.</h3>
              <div className="my-6 flex flex-wrap items-center gap-3 font-mono text-sm"><code className={chip}>next_after_id</code><ArrowRight size={16} className="text-v3-muted" aria-hidden="true" /><code className={chip}>after_id</code></div>
              <p className="text-[0.9375rem] leading-7 text-v3-soft">Usa <code>start_date</code> y <code>end_date</code>. El final debe ser anterior al mismo día del mes siguiente al inicio. Envía <code>meta.next_after_id</code> como <code>after_id</code> hasta que el cursor sea <code>null</code>.</p>
              <p className="mb-5 mt-3 text-[0.9375rem] leading-7 text-v3-soft">Con <code>date_basis=updated</code> puedes buscar cambios. El libro expone estado actual, no un historial de eliminaciones: solapa ventanas y reconcilia lo que ya guardaste.</p>
              <V3TextLink to="/desarrolladores/guias/compras-revisadas-erp" className="mt-auto self-start">Implementar cursor y reconciliación</V3TextLink>
            </V3Card>
          </div>
          <div className="v3-disclosures mt-8">{contractNotes.map(([title, text]) => <V3Disclosure key={title} summary={title}><p>{text}</p></V3Disclosure>)}</div>
        </section>

        <section id="webhooks" className="v3-block" aria-labelledby="webhooks-title">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <h2 id="webhooks-title" className="v3-h2">Recibe el cambio.<br />No pierdas el contexto.</h2>
              <p className="v3-body mt-5">Los webhooks evitan consultar todo el día. Tu receptor debe estar preparado para una entrega repetida, un retraso o una caída.</p>
              <div className="mt-6 flex flex-col items-start gap-1">
                <V3TextLink to="/desarrolladores/guias/recibir-webhooks">Construir el receptor</V3TextLink>
                <a href="/api/examples/verify-ruka-webhook.mjs" download className="v3-text-link"><Download size={16} aria-hidden="true" /> Descargar verificador de firma</a>
              </div>
              <p className="v3-hint">Ejemplo Node.js. No incluye almacenamiento ni un worker.</p>
            </div>
            <ApiDeliveryGuide />
          </div>
          <div className="v3-disclosures mt-8">
            <V3Disclosure summary="Antes de registrar una suscripción">
              <p>Necesitas una clave permanente de la persona dueña de la cuenta con administración y reportes, y un receptor HTTPS en el puerto 443 que responda al HEAD de comprobación con 2xx o 405. Guarda el signing_secret al crear: solo se muestra una vez. PATCH reemplaza la lista de eventos; agregar uno no recupera el pasado.</p>
              <a href={`${reference}#webhooks-guide`} className="v3-text-link mt-3">Eventos, intentos y contrato de entrega <ArrowUpRight size={16} aria-hidden="true" /></a>
            </V3Disclosure>
          </div>
        </section>

        <ApiErrorGuide />
        <ApiReadiness />

        <V3Card as="section" className="mt-16 flex flex-col justify-between gap-6 md:flex-row md:items-center lg:mt-24">
          <div className="max-w-2xl"><h2 className="v3-h3">Llévate el contrato a tus herramientas.</h2><p className="mt-3 text-[0.9375rem] leading-7 text-v3-soft">OpenAPI 3.1 con las diez operaciones, autenticación, parámetros y respuestas de referencia. Impórtalo en tu entorno: no es un SDK ni una sandbox.</p></div>
          <a href="/api/openapi.json" download className="v3-btn v3-btn--ghost self-start md:self-auto"><Download size={17} aria-hidden="true" /> Descargar OpenAPI · JSON</a>
        </V3Card>

        <section id="preguntas" className="v3-block grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16" aria-labelledby="faq-title">
          <h2 id="faq-title" className="v3-h2">Antes de conectar<br />una cuenta real.</h2>
          <div className="v3-disclosures">{developerFaqs.map(faq => <V3Disclosure key={faq.question} summary={faq.question}><p>{faq.answer}</p></V3Disclosure>)}</div>
        </section>
        <p className="v3-small mt-8 max-w-3xl text-v3-muted">Referencia revisada el <time dateTime="2026-10-26">26 de octubre de 2026</time>. Consulta el contrato enlazado para los campos y permisos vigentes. Los ejemplos de esta página no consultan datos de clientes.</p>
        <ResourceNextStep path="/desarrolladores" />
      </div>
    </div>
  </V3PageShell>;
}
