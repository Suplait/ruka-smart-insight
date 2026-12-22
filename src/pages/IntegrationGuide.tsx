import { ArrowDown, ArrowRight, Check, Info } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import guides from "@/content/integrationGuides.json";
import { cn } from "@/lib/utils";
import NotFound from "@/pages/NotFound";

/** Heading on the left, its content on the right: the two columns every section of the guide shares. */
const splitClass = "grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16";

const anchors = [
  { id: "flow-heading", label: "Recorrido" },
  { id: "complement-heading", label: "Responsabilidades" },
  { id: "example-heading", label: "Ejemplo" },
  { id: "requisitos-conexion", label: "Requisitos y límites" },
] as const;

export default function IntegrationGuide({ guide: supplied }: { guide?: typeof guides[number] }) {
  const { slug } = useParams();
  const guide = supplied ?? guides.find((item) => item.slug === slug);
  if (!guide) return <NotFound />;
  const exampleFlow = [guide.example.input, guide.example.action, guide.example.output];
  return (
    <V3PageShell
      stickyAction={false}
      seo={<MarketingSeo path={`/integraciones/${guide.slug}`} name={`Ruka y ${guide.name}`} title={guide.title} description={guide.description} faqs={guide.faq} />}
    >
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            className="!mb-10"
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }, { label: "Integraciones", to: "/integraciones" }]} current={guide.name} />}
            eyebrow={
              <span className="mb-3 flex flex-wrap items-center gap-4">
                {/* The iDTECloud wordmark is half white: it stays on the ink. */}
                <span className={cn("v3-tile h-14 !px-4", guide.slug === "idtecloud" ? "border border-v3-line !bg-v3-sunk" : "!bg-white")}>
                  <img src={guide.logo} alt={guide.name} className="h-8 max-w-36 object-contain" />
                </span>
                Ruka + {guide.name}
              </span>
            }
            title={guide.headline}
            lead={guide.lead}
            aside={
              <V3Card variant="panel">
                <p className="v3-small font-semibold text-v3-muted">Alcance de esta conexión</p>
                <p className="v3-h2 mt-3">{guide.direction}</p>
                <p className="v3-body mt-4">{guide.scope}</p>
                <p className="v3-small mt-6 border-t border-v3-line pt-5 text-v3-soft">Confirmamos los accesos y el alcance para tu empresa antes de implementarlo.</p>
              </V3Card>
            }
          />

          <nav aria-label="En esta integración" className="flex flex-wrap gap-x-7 border-t border-v3-line pt-3 text-sm">
            {anchors.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="v3-text-link">
                {label}
              </a>
            ))}
          </nav>

          <section className="pt-14 lg:pt-20" aria-labelledby="flow-heading">
            <h2 id="flow-heading" className="v3-h2">Qué pasa con la información.</h2>
            <div className="mt-8 grid items-stretch gap-3 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-5">
              <V3Card>
                <h3 className="v3-small font-semibold text-v3-muted">Qué entra</h3>
                <p className="v3-lead mt-2">{guide.input}</p>
              </V3Card>
              <span aria-hidden="true" className="grid place-items-center text-v3-accent">
                <ArrowDown size={22} className="lg:hidden" />
                <ArrowRight size={24} className="hidden lg:block" />
              </span>
              <V3Card variant="panel">
                <h3 className="v3-small font-semibold text-v3-accent">Qué queda al final</h3>
                <p className="v3-lead mt-2 !text-v3-fg">{guide.output}</p>
              </V3Card>
            </div>
            <ol className="mt-12 grid gap-8 md:grid-cols-3 lg:mt-14 lg:gap-12">
              {guide.steps.map((step, index) => (
                <li key={step.title} className="border-t border-v3-line pt-6">
                  <span className="v3-num text-sm font-semibold text-v3-accent">{index + 1}</span>
                  <h3 className="v3-h3 mt-3">{step.title}</h3>
                  <p className="v3-body mt-3">{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={cn("v3-block", splitClass)} aria-labelledby="complement-heading">
            <div>
              <h2 id="complement-heading" className="v3-h2">Tu sistema sigue en su lugar.</h2>
              <p className="v3-small mt-5 max-w-[52ch] text-v3-soft">Un logo no implica que todos los módulos estén conectados. Confirmamos las funciones y permisos de tu cuenta antes de activar el proceso.</p>
            </div>
            <div>
              <div className="grid gap-8 md:grid-cols-2 md:gap-10">
                <div>
                  <h3 className="font-semibold text-v3-fg">Qué permanece en {guide.name}</h3>
                  <p className="v3-body mt-3">{guide.operating.stays}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-v3-accent">Qué hace Ruka entre medio</h3>
                  <p className="v3-body mt-3">{guide.operating.ruka}</p>
                </div>
              </div>
              <div className="v3-disclosures mt-10">
                {[["Cómo se conecta", guide.operating.method], ["Cuándo se actualiza", guide.operating.frequency], ["Si algo queda pendiente", guide.operating.failure]].map(([title, text], index) => (
                  <V3Disclosure key={title} summary={title} open={index === 0}>
                    <p>{text}</p>
                  </V3Disclosure>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-16 lg:mt-24" aria-labelledby="example-heading">
            <V3Card variant="panel" className="grid gap-10 lg:grid-cols-2 lg:gap-16 lg:!p-12">
              <div>
                <p className="v3-page-head__eyebrow">Un ejemplo de uso</p>
                <h2 id="example-heading" className="v3-h2">{guide.example.title}</h2>
                <p className="v3-body mt-5">{guide.example.text}</p>
              </div>
              <div className="flex flex-col justify-center" aria-label="Flujo del ejemplo">
                {exampleFlow.map((text, index) => {
                  const done = index === exampleFlow.length - 1;
                  return (
                    <div key={text} className="flex items-center gap-4 border-b border-v3-line py-5 first:pt-0">
                      <span aria-hidden="true" className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", done ? "bg-v3-ok-wash text-v3-ok" : "bg-v3-wash text-v3-accent")}>
                        {done ? <Check size={18} /> : <ArrowDown size={18} />}
                      </span>
                      <p className="font-medium text-v3-fg md:text-lg">{text}</p>
                    </div>
                  );
                })}
                <V3TextLink to={guide.guide.href} className="mt-5 self-start">
                  {guide.guide.label}
                </V3TextLink>
                {(guide.slug === "chipax" || guide.slug === "nubox") && (
                  <V3TextLink to={`/comparar/ruka-vs-${guide.slug}`} className="mt-2 self-start">
                    Comparar Ruka y {guide.name}
                  </V3TextLink>
                )}
              </div>
            </V3Card>
          </section>

          <section id="requisitos-conexion" className="mt-16 grid gap-4 lg:mt-24 lg:grid-cols-2 lg:gap-6">
            <V3Card>
              <h2 className="v3-h3">Lo que necesitamos para partir.</h2>
              <ul className="mt-6 grid gap-4">
                {guide.requirements.map((text) => (
                  <li key={text} className="flex gap-3 leading-relaxed text-v3-soft">
                    <Check className="mt-1 shrink-0 text-v3-ok" size={18} aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </V3Card>
            <V3Card variant="dashed">
              <h2 className="v3-h3">Lo que esta conexión no implica.</h2>
              <ul className="mt-6 grid gap-4">
                {guide.limits.map((text) => (
                  <li key={text} className="flex gap-3 leading-relaxed text-v3-soft">
                    <Info className="mt-1 shrink-0 text-v3-muted" size={18} aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </V3Card>
          </section>

          {guide.slug === "sii" && (
            <section className={cn("v3-block", splitClass)} aria-labelledby="missing-detail-title">
              <div>
                <p className="v3-page-head__eyebrow">Cuando falta información</p>
                <h2 id="missing-detail-title" className="v3-h2">La factura aparece. Los productos, no.</h2>
                <p className="v3-body mt-5">Tener folio, proveedor y monto permite identificar la compra. No significa que tengas sus cantidades, unidades y precios por línea para actualizar costos o stock.</p>
              </div>
              <div>
                <ol>
                  <li className="border-b border-v3-line pb-6">
                    <h3 className="font-semibold text-v3-fg">1. Identifica qué falta.</h3>
                    <p className="v3-body mt-2">Compara el documento con lo que necesita el siguiente paso: nombre del producto, cantidad, unidad y precio. Marca lo desconocido como pendiente; no como cero.</p>
                  </li>
                  <li className="border-b border-v3-line py-6">
                    <h3 className="font-semibold text-v3-fg">2. Busca una fuente que contenga las líneas.</h3>
                    <p className="v3-body mt-2">Revisa si tienes el XML o un PDF legible. Si ninguno trae el detalle, pídelo al proveedor indicando el folio. Un comprobante de pago no reemplaza la descripción de lo comprado.</p>
                  </li>
                  <li className="py-6">
                    <h3 className="font-semibold text-v3-fg">3. Confirma antes de continuar.</h3>
                    <p className="v3-body mt-2">Compras confirma el detalle; operación, las unidades y lo recibido. Solo entonces puedes definir qué información está lista para alimentar otro sistema.</p>
                  </li>
                </ol>
                <blockquote className="v3-card v3-card--sunk">
                  <p className="v3-small font-semibold text-v3-accent">Un mensaje que puedes adaptar</p>
                  <p className="v3-body mt-2">«Tenemos registrada la factura [folio], pero nos falta el detalle de productos, cantidades y unidades. ¿Nos puedes enviar su XML o el documento donde figuren esas líneas?»</p>
                </blockquote>
                <p className="v3-small mt-6 max-w-[66ch] leading-relaxed text-v3-soft">
                  No compartas credenciales del SII para resolverlo.{" "}
                  <Link to="/blog/actualizar-costos-precios-proveedores#presentacion-desconocida" className="font-semibold text-v3-accent underline underline-offset-4">
                    Si el detalle llegó pero la unidad no está clara, revisa cómo tratar cajas y kilos.
                  </Link>
                </p>
              </div>
            </section>
          )}

          {guide.slug === "toteat" && (
            <section className="v3-block flex flex-col items-start gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-16" aria-labelledby="dossier-title">
              <div>
                <p className="v3-page-head__eyebrow">Para trabajar con tu equipo</p>
                <h2 id="dossier-title" className="v3-h2">Una compra, desde el origen hasta el resultado.</h2>
                <p className="v3-body mt-5">Qué datos reunir y qué revisar para registrar tus compras en Toteat. Incluye una hoja práctica para organizar el proceso con tu equipo.</p>
              </div>
              <V3ButtonLink to="/procesos/registrar-compras-toteat" variant="ghost" className="shrink-0">
                Ver la guía
              </V3ButtonLink>
            </section>
          )}

          <section className={cn("v3-block", splitClass)}>
            <h2 className="v3-h2">Antes de conectarlo.</h2>
            <div>
              <div className="v3-disclosures">
                {guide.faq.map((faq) => (
                  <V3Disclosure key={faq.question} summary={faq.question}>
                    <p>{faq.answer}</p>
                  </V3Disclosure>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-x-7 text-sm">
                {guide.sources.map((source) => (
                  <a key={source.url} href={source.url} className="inline-flex min-h-11 items-center text-v3-soft underline decoration-v3-control underline-offset-4 hover:text-v3-accent">
                    {source.label}
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section className="v3-next flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            <div>
              <h2 className="v3-h2">¿Cómo sería con tu operación?</h2>
              <p className="v3-body mt-4">Revisamos el proceso, los accesos y qué trabajo puede hacer Ruka.</p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6">
              <V3ButtonLink to="/register">Agendar 30 min</V3ButtonLink>
              <V3TextLink to={guide.product.href}>{guide.product.label}</V3TextLink>
            </div>
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}
