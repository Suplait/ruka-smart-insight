import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowDown, ArrowUpRight, FileText, MapPin } from "lucide-react";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Badge, V3Card } from "@/components/v3/ds/V3Surface";
import { SupplierShell } from "./SupplierShell";
import { SupplierPriceInvite } from "./SupplierPriceInvite";
import { SupplierPurchaseReview } from "./SupplierPurchaseReview";
import {
  SupplierCopy,
  SupplierDownload,
  supplierButton,
} from "./SupplierActions";
import { SupplierRutCheck } from "./SupplierRutCheck";
import {
  SupplierActivities,
  SupplierQuestions,
  SupplierSources,
  SupplierSectionNav,
} from "./SupplierDetails";
import { supplierHeading, supplierLink, supplierSection } from "./supplierStyles";
import {
  supplierDate,
  supplierFaqs,
  supplierPageTitle,
  supplierRegionLabel,
  supplierSourceMonth,
  supplierIdentityText,
} from "@/utils/supplierPresentation";
import {
  sourceCaption,
  supplierInquiry,
  supplierRecordRows,
  supplierUrl,
} from "@/utils/supplierWorkspace";
import type { SupplierProfile } from "@/types/supplier";

const rowClass =
  "grid gap-2 border-b border-v3-line py-4 last:border-b-0 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6";

export function SupplierProfileView({ profile }: { profile: SupplierProfile }) {
  const registry = profile.registry;
  const annual = registry?.annual;
  const path = `/proveedores/${profile.slug}`;
  const channel = profile.channel?.url ?? profile.website;
  const categoryUrl = `/proveedores?rubro=${encodeURIComponent(profile.category)}`;
  const regionUrl = annual
    ? `/proveedores?region=${encodeURIComponent(annual.region)}`
    : "";
  return (
    <SupplierShell
      path={path}
      title={supplierPageTitle(profile)}
      description={profile.summary}
      name={profile.name}
      faqs={supplierFaqs(profile)}
      entity={{
        "@type": "Organization",
        "@id": `${supplierUrl(profile)}#supplier`,
        name: profile.name,
        legalName: profile.legalName,
        taxID: profile.rut,
        ...(profile.website ? { url: profile.website } : {}),
      }}
    >
      <Helmet>
        <script id="supplier-profile-data" type="application/json">
          {JSON.stringify(profile).replace(/</g, "\\u003c")}
        </script>
      </Helmet>
      <V3PageHead
        size={profile.name.length > 24 ? "compact" : "default"}
        className="break-words"
        eyebrow={
          <span className="flex flex-wrap items-center gap-x-4">
            <Link to={categoryUrl} className={supplierLink}>
              {profile.category}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <span className="hidden font-normal text-v3-muted sm:inline">
              Directorio de empresas · Chile
            </span>
          </span>
        }
        title={profile.name}
        lead={
          profile.channel
            ? profile.summary
            : "Razón social, RUT y antecedentes públicos para identificar a esta empresa antes de registrar una compra."
        }
        aside={
          <V3Card variant="panel" className="lg:ml-auto lg:max-w-[420px]">
            <p className="text-sm font-semibold text-v3-accent">
              RUT de la empresa
            </p>
            <p className="v3-figure mt-3 select-all whitespace-nowrap !text-[clamp(2rem,1.5rem+1.6vw,2.75rem)]">
              {profile.rut}
            </p>
            <SupplierCopy
              text={profile.rut}
              label="Copiar RUT"
              success="RUT copiado"
              className="mt-5"
            />
            <div className="mt-5 grid justify-items-start border-t border-v3-line pt-3 text-sm text-v3-soft">
              {annual ? (
                <a
                  href="#ubicacion"
                  className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
                >
                  <MapPin size={16} className="shrink-0 text-v3-accent" aria-hidden="true" />
                  <span>
                    {annual.commune}{" "}
                    <span className="text-v3-muted">· registro {annual.year}</span>
                  </span>
                </a>
              ) : (
                <span className="py-2">Sin antecedente publicado en esta ficha</span>
              )}
              <a
                href="#fuentes"
                className="inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
              >
                <FileText size={16} className="shrink-0 text-v3-accent" aria-hidden="true" />
                <span>
                  {profile.sources.length} fuentes · consultadas el{" "}
                  <time dateTime={profile.reviewedAt}>
                    {supplierDate(profile.reviewedAt)}
                  </time>
                </span>
              </a>
            </div>
          </V3Card>
        }
        actions={
          <a href="#contacto-proveedor" className={supplierLink}>
            {channel ? "Ver contacto oficial" : "Antes de contactar"}
            <ArrowDown size={14} aria-hidden="true" />
          </a>
        }
      />
      <SupplierPriceInvite name={profile.name} />
      <div className="grid items-start gap-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-16">
        <aside className="max-lg:w-full lg:sticky lg:top-28">
          <SupplierSectionNav profile={profile} />
          <p className="mt-6 hidden px-4 text-[0.8125rem] leading-6 text-v3-muted lg:block">
            Consulta antecedentes.
            <br />
            Contrasta tu documento.
            <br />
            Llévate los datos.
          </p>
        </aside>
        <div className="min-w-0">
          <section
            id="identidad"
            data-supplier-section
            className="scroll-mt-4"
          >
            <V3Card variant="panel">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className={supplierHeading}>
                  Identificación para tu compra
                </h2>
                <span className="text-[0.8125rem] text-v3-muted">
                  {registry
                    ? `Nómina SII · ${supplierSourceMonth(registry.sourceDate)}`
                    : "Según las fuentes de la ficha"}
                </span>
              </div>
              <p className="v3-body mt-3">
                Compara estos dos datos con el documento. Un nombre parecido no
                significa que sea la misma empresa.
              </p>
              <dl className="mt-6 border-t border-v3-line text-sm">
                <div className={rowClass}>
                  <dt className="text-v3-muted">Razón social</dt>
                  <dd className="select-all break-words text-base font-semibold leading-7">
                    {profile.legalName}
                  </dd>
                </div>
                <div className={rowClass}>
                  <dt className="text-v3-muted">RUT</dt>
                  <dd className="select-all text-lg font-semibold tabular-nums">
                    {profile.rut}
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap items-start gap-2">
                <SupplierCopy
                  text={supplierIdentityText(profile)}
                  label="Copiar identificación"
                  success="Razón social y RUT copiados."
                />
                <SupplierCopy
                  text={supplierUrl(profile)}
                  label="Copiar enlace de la ficha"
                  success="Enlace copiado"
                />
                <SupplierDownload
                  rows={supplierRecordRows(profile)}
                  filename={`ruka-${profile.rut}-ficha.csv`}
                />
              </div>
              <p className="v3-hint">
                El CSV incluye los antecedentes publicados, sus períodos y
                enlaces a las fuentes.
              </p>
            </V3Card>
            <SupplierRutCheck profile={profile} />
            <div className="v3-disclosures mt-6">
            <V3Disclosure summary="Más sobre esta razón social">
              <dl className="text-sm">
                {registry && (
                  <>
                    <div className={rowClass}>
                      <dt className="text-v3-muted">Tipo de organización</dt>
                      <dd className="leading-6">{registry.legalSubtype}</dd>
                    </div>
                    {registry.startedAt && (
                      <div className={rowClass}>
                        <dt className="text-v3-muted">
                          Inicio de vigencia en nómina
                        </dt>
                        <dd>
                          <time dateTime={registry.startedAt}>
                            {supplierDate(registry.startedAt)}
                          </time>
                          <p className="mt-2 leading-6 text-v3-muted">
                            Fecha del registro de razón social. No acredita la
                            fundación ni el inicio de actividades.
                          </p>
                        </dd>
                      </div>
                    )}
                  </>
                )}
                {!!profile.aliases.length && (
                  <div className={rowClass}>
                    <dt className="text-v3-muted">
                      Otros nombres de búsqueda
                    </dt>
                    <dd className="leading-7">{profile.aliases.join(" · ")}</dd>
                  </div>
                )}
              </dl>
              <p className="pt-4 text-sm leading-7">
                {profile.identityNote}
              </p>
            </V3Disclosure>
            </div>
          </section>
          <section
            id="contacto-proveedor"
            data-supplier-section
            className={supplierSection}
          >
            <p className="v3-page-head__eyebrow">
              Contacto del proveedor
            </p>
            <h2 className={supplierHeading}>
              {channel
                ? "Continúa en su canal oficial"
                : "¿Buscas cotizar o comprar?"}
            </h2>
            <div className="mt-6 grid items-start gap-8 md:grid-cols-2">
              <div>
                <p className="v3-body">
                  {profile.channel?.note ??
                    (profile.website
                      ? "Consulta el sitio oficial para conocer sus canales de atención y confirmar las condiciones de tu compra."
                      : "Esta ficha no tiene un canal comercial verificado. Confirma el contacto directamente con la empresa antes de enviar un pedido o pagar.")}
                </p>
                {channel && (
                  <>
                    <a
                      href={channel}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${supplierButton} mt-4`}
                    >
                      {profile.channel?.label ?? "Visitar sitio oficial"}
                      <ArrowUpRight
                        size={16}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      <span className="sr-only"> (abre otra pestaña)</span>
                    </a>
                    <p className="v3-hint break-words">
                      {sourceCaption(channel).host} · abre otra pestaña
                    </p>
                  </>
                )}
                <p className="v3-hint !mt-5">
                  Ruka es el directorio, no este proveedor. No recibimos pedidos
                  ni pagos en su nombre.
                </p>
              </div>
              <V3Card className="md:!p-6">
                <h3 className="font-semibold">
                  Llega con las preguntas claras
                </h3>
                <p className="mt-2 text-sm leading-6 text-v3-soft">
                  Pide catálogo y precios, unidad de venta, pedido mínimo,
                  despacho y cómo resuelven diferencias en la entrega.
                </p>
                <SupplierCopy
                  text={supplierInquiry(profile)}
                  label="Copiar consulta para el proveedor"
                  success="Consulta copiada"
                  className="mt-4"
                />
                <p className="v3-hint">
                  Borrador para que tú lo envíes. No enviamos mensajes.
                </p>
              </V3Card>
            </div>
          </section>
          <SupplierPurchaseReview profile={profile} />
          <SupplierActivities profile={profile} />
          {annual && (
            <section
              id="ubicacion"
              data-supplier-section
              className={supplierSection}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className={supplierHeading}>
                  Ubicación y registro empresarial
                </h2>
                <V3Badge tone="neutral">
                  Antecedente histórico · {annual.year}
                </V3Badge>
              </div>
              <div className="mt-6 grid gap-6 rounded-v3-lg border border-v3-line p-5 sm:grid-cols-2 sm:p-6">
                <div>
                  <p className="text-[0.8125rem] font-medium text-v3-muted">
                    Domicilio tributario informado
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight">
                    {annual.commune}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-v3-soft">
                    {annual.province} · {supplierRegionLabel(annual.region)}
                  </p>
                </div>
                <p className="self-center text-sm leading-7 text-v3-soft">
                  Corresponde al año comercial {annual.year}. No indica dónde
                  despacha, si atiende público ni dónde está hoy.
                </p>
              </div>
              <dl className="mt-4 text-sm">
                {[
                  [
                    `Actividad principal en ${annual.year}`,
                    annual.mainActivity,
                  ],
                  ["Rubro", annual.sector],
                  ["Subrubro", annual.subsector],
                ].map(([label, value]) => (
                  <div key={label} className={rowClass}>
                    <dt className="text-v3-muted">{label}</dt>
                    <dd className="leading-7">{value}</dd>
                  </div>
                ))}
                {annual.employees !== null && (
                  <div className={rowClass}>
                    <dt className="text-v3-muted">
                      Trabajadores informados en {annual.year}
                    </dt>
                    <dd>
                      <span className="text-xl font-semibold tabular-nums">
                        {annual.employees.toLocaleString("es-CL")}
                      </span>
                      <p className="mt-1 leading-6 text-v3-muted">
                        Dato anual del SII; no representa la dotación actual.
                      </p>
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}
          <SupplierQuestions profile={profile} />
          <SupplierSources profile={profile} />
          <nav
            aria-label="Explorar empresas relacionadas"
            className="v3-block lg:!mt-16 lg:!pt-12"
          >
            <h2 className="v3-h3">
              Sigue explorando el directorio
            </h2>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              <Link to={categoryUrl} className={supplierLink}>
                Ver empresas de {profile.category.toLocaleLowerCase("es-CL")}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              {annual && (
                <Link to={regionUrl} className={supplierLink}>
                  Ver empresas en {supplierRegionLabel(annual.region)}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
            <p className="v3-hint">
              Agrupadas por antecedentes publicados, no por recomendación
              comercial.
            </p>
          </nav>
        </div>
      </div>
    </SupplierShell>
  );
}
