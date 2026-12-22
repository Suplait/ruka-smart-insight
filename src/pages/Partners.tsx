import { useState } from "react";
import { ArrowDown, ArrowRight, ChartNoAxesCombined, Check, ChevronDown, Copy, Database, Maximize2, Workflow, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Tabs from "@radix-ui/react-tabs";
import { CompanySection } from "@/components/company/CompanySection";
import { IngredientExample } from "@/components/partners/IngredientExample";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Callout, V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { createPartnerBrief, partnerComparison, partnerFaqs, partnerProcesses, partnerSources, partnersDescription, partnersPath, partnersTitle } from "@/content/partnersContent";
import { organizationId } from "@/utils/structuredData";

/** The dialog lives in a portal, outside the root that draws the focus ring. */
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-v3-accent";

const ANCHORS = [
  { id: "sin-con-ruka", label: "Qué cambia con Ruka" },
  { id: "datos-y-api", label: "Tus dashboards" },
  { id: "colaboracion", label: "El primer paso" },
  { id: "preguntas", label: "Antes de trabajar juntos" },
] as const;

const apiFlow = [
  { icon: Database, title: "La operación del cliente", copy: "Compras, proveedores y movimientos en sus sistemas. Cada restaurante conserva sus accesos y sus decisiones." },
  { icon: Workflow, title: "Ruka organiza y ejecuta", copy: "Registro, conciliación, insumos maestros y costos unitarios, según las conexiones y reglas que acordemos." },
  { icon: ChartNoAxesCombined, title: "Tu análisis, vía API", copy: "Construye seguimiento de costos, compras por proveedor o indicadores propios con la información disponible y autorizada." },
] as const;

const collaborationSteps = [
  ["Nos cuentas el caso", "Qué se hace a mano, quién lo hace y qué sistemas toca."],
  ["Revisamos la viabilidad", "Conexiones, reglas y resultado esperado. Sin prometer lo que no podemos ejecutar."],
  ["Acordamos el alcance", "Implementación, operación, costos y responsables. Antes de proponérselo al cliente."],
  ["Probamos y decidimos", "Con su autorización, comprobamos el recorrido. Solo ampliamos lo que funciona."],
] as const;

function ProductImage({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="min-w-0">
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button type="button" className="group block w-full rounded-v3-lg text-left" aria-label={`Ampliar imagen: ${alt}`}>
            <span className="v3-shot block">
              <img src={src} alt={alt} width={1200} height={900} loading="lazy" className="aspect-[4/3] w-full object-contain" />
            </span>
            <span className="mt-2 flex min-h-11 items-center gap-2 text-sm font-semibold text-v3-accent underline-offset-4 group-hover:underline">
              <Maximize2 size={15} aria-hidden="true" />
              Ampliar captura
            </span>
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-v3-sunk opacity-90" />
          <Dialog.Content
            className={`fixed left-1/2 top-1/2 z-[91] max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-v3-lg border border-v3-line-strong bg-v3-raise p-4 text-v3-fg sm:p-6 ${focus}`}
          >
            <Dialog.Title className="pr-14 text-lg font-semibold">Detalle de la plataforma</Dialog.Title>
            <Dialog.Description className="mt-1 pr-14 text-sm leading-6 text-v3-soft">{caption}</Dialog.Description>
            <div className={`mt-5 max-h-[70dvh] overflow-auto rounded-v3-md ${focus}`} tabIndex={0} aria-label="Imagen ampliada; puedes desplazarte para ver el detalle">
              <img src={src} alt={alt} className="h-auto w-full min-w-[720px]" />
            </div>
            <Dialog.Close
              className={`absolute right-3 top-3 flex size-11 items-center justify-center rounded-full text-v3-soft transition-colors hover:bg-v3-wash hover:text-v3-fg ${focus}`}
              aria-label="Cerrar imagen"
            >
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <figcaption className="v3-small text-v3-muted">{caption}</figcaption>
    </figure>
  );
}

function ProcessExplorer() {
  return (
    <Tabs.Root defaultValue="compras" activationMode="automatic">
      <Tabs.List className="v3-seg !grid !w-full grid-cols-3 sm:!flex sm:!w-fit" aria-label="Explora el trabajo que puedes automatizar">
        {partnerProcesses.map((item) => (
          <Tabs.Trigger key={item.id} value={item.id} aria-label={item.label} className="v3-seg__item !px-1 !text-[0.8125rem] sm:!px-5 sm:!text-sm">
            <span className="sm:hidden">{item.shortLabel}</span>
            <span className="hidden sm:inline">{item.label}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {partnerProcesses.map((item) => (
        <Tabs.Content key={item.id} value={item.id} forceMount className="mt-5 rounded-v3-lg data-[state=inactive]:hidden">
          <V3Card variant="panel" className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:!p-12">
            <div className="flex flex-col items-start">
              <h3 className="v3-h3 max-w-[24ch] text-balance lg:!text-[1.75rem]">{item.title}</h3>
              <p className="v3-body mt-3">{item.benefit}</p>
              <dl className="mt-6 w-full divide-y divide-v3-line border-t border-v3-line text-[0.9375rem] leading-relaxed [&>div]:py-4">
                <div>
                  <dt className="font-semibold text-v3-accent">Ruka se ocupa de</dt>
                  <dd className="mt-1 text-v3-soft">{item.ruka}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-v3-fg">Tu consultora aporta</dt>
                  <dd className="mt-1 text-v3-soft">{item.consultant}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-v3-fg">El equipo decide cuando hay</dt>
                  <dd className="mt-1 text-v3-soft">{item.review}</dd>
                </div>
              </dl>
              <V3TextLink to={item.path} className="mt-auto">
                Ver {item.label.toLowerCase()}
              </V3TextLink>
            </div>
            <ProductImage src={item.image} alt={item.imageAlt} caption={item.caption} />
          </V3Card>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

function BriefBuilder() {
  const [process, setProcess] = useState<string>(partnerProcesses[0].label);
  const [source, setSource] = useState<string>(partnerSources[0]);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "fallback">("idle");
  const brief = createPartnerBrief(process, source);
  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(brief);
      setCopyState("copied");
    } catch {
      setCopyState("fallback");
    }
  }
  return (
    <details className="v3-card v3-card--panel v3-card--flush group mt-6">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-v3-lg px-5 py-4 font-semibold transition-colors hover:text-v3-accent focus-visible:!outline-offset-[-3px] md:px-8 [&::-webkit-details-marker]:hidden">
        ¿Quieres ordenar la idea con tu equipo?
        <ChevronDown size={19} className="shrink-0 text-v3-accent group-open:rotate-180 motion-safe:transition-transform" aria-hidden="true" />
      </summary>
      <div className="border-t border-v3-line p-5 md:p-8">
        <p className="v3-body">Arma un resumen para copiar. Es opcional: no necesitas completarlo para conversar. No se guarda ni se envía a Ruka.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="v3-label" htmlFor="partner-process">
              Trabajo a revisar
            </label>
            <select id="partner-process" value={process} onChange={(event) => { setProcess(event.target.value); setCopyState("idle"); }} className="v3-input">
              {partnerProcesses.map((item) => (
                <option key={item.label}>{item.label}</option>
              ))}
              <option>Insumos maestros y costos unitarios</option>
              <option>Datos para dashboards vía API</option>
              <option>Otro proceso recurrente</option>
            </select>
          </div>
          <div>
            <label className="v3-label" htmlFor="partner-source">
              Fuentes o sistemas
            </label>
            <select id="partner-source" value={source} onChange={(event) => { setSource(event.target.value); setCopyState("idle"); }} className="v3-input">
              {partnerSources.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-6 rounded-v3-md border border-v3-line bg-v3-sunk p-5" aria-label="Vista previa del resumen">
          <p className="font-semibold text-v3-fg">{process}</p>
          <p className="mt-1 text-[0.9375rem] leading-relaxed text-v3-soft">
            Fuentes: {source}. Revisaremos qué se repite, dónde debe quedar el resultado, las reglas y cómo comprobar que funciona.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={copyBrief} className="v3-btn v3-btn--ghost">
            {copyState === "copied" ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            {copyState === "copied" ? "Resumen copiado" : "Copiar resumen"}
          </button>
          <p role="status" className={`v3-small ${copyState === "copied" ? "text-v3-ok" : copyState === "fallback" ? "text-v3-warn" : "text-v3-muted"}`}>
            {copyState === "copied" ? "Listo para compartir con tu equipo. No se envió a Ruka." : copyState === "fallback" ? "No pudimos copiarlo. Selecciona el texto del resumen y cópialo manualmente." : "No incluyas contraseñas ni datos de tus clientes."}
          </p>
        </div>
        {copyState === "fallback" && <textarea aria-label="Resumen para copiar manualmente" readOnly value={brief} rows={10} className="v3-input mt-4 resize-y" />}
      </div>
    </details>
  );
}

export default function Partners() {
  return (
    <V3PageShell
      stickyAction={false}
      action={{ label: "Conversemos", to: "/one/contacto" }}
      pageLinks={ANCHORS}
      seo={
        <MarketingSeo path={partnersPath} title={partnersTitle} description={partnersDescription} name="Automatización para consultoras de restaurantes" image="/partners-og.png" imageAlt="Ruka para consultoras de restaurantes: tu experiencia, más alcance." faqs={partnerFaqs} primaryEntity={{ "@type": "Service", "@id": "https://www.ruka.ai/partners#service", name: "Automatización operativa para consultoras de restaurantes", description: partnersDescription, serviceType: "Automatización de procesos operativos", provider: { "@id": organizationId }, audience: { "@type": "Audience", audienceType: "Consultoras de restaurantes y asesorías gastronómicas" }, url: "https://www.ruka.ai/partners" }} />
      }
    >
      <div id="partners-main" className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Para consultoras de restaurantes" />}
            title={
              <>
                Tu experiencia. <em className="v3-accent">Más alcance.</em>
              </>
            }
            lead="Ruka automatiza la operación de tus clientes y organiza sus datos para que tu consultoría gastronómica aporte más valor."
            actions={
              <>
                <V3ButtonLink to="/one/contacto">Conversemos</V3ButtonLink>
                <a href="#sin-con-ruka" className="v3-btn v3-btn--ghost">
                  Qué cambia con Ruka <ArrowDown size={17} aria-hidden="true" />
                </a>
              </>
            }
            aside={<IngredientExample />}
          />
        </div>

        <CompanySection
          id="sin-con-ruka"
          headingId="partner-value"
          title="Que tu tiempo se vaya en asesorar."
          lead="Cuando ordenar la información se vuelve un trabajo en sí mismo, queda menos espacio para mejorar el negocio."
        >
          <V3Card flush className="divide-y divide-v3-line">
            <div aria-hidden="true" className="hidden grid-cols-[0.75fr_1fr_1.15fr] bg-v3-raise text-sm font-semibold text-v3-soft md:grid [&>span]:px-6 [&>span]:py-4">
              <span>En tu asesoría</span>
              <span>Sin Ruka</span>
              <span className="bg-v3-wash text-v3-accent">Con Ruka</span>
            </div>
            {partnerComparison.map((item) => (
              <article key={item.task} className="grid md:grid-cols-[0.75fr_1fr_1.15fr]">
                <h3 className="px-5 pt-6 text-lg font-semibold leading-snug md:px-6 md:pb-6">{item.task}</h3>
                <div className="px-5 py-4 md:px-6 md:py-6">
                  <p className="v3-micro mb-1 text-v3-muted md:sr-only">Sin Ruka</p>
                  <p className="text-[0.9375rem] leading-relaxed text-v3-soft">{item.without}</p>
                </div>
                <div className="bg-v3-wash px-5 py-4 md:px-6 md:py-6">
                  <p className="v3-micro mb-1 text-v3-accent md:sr-only">Con Ruka</p>
                  <p className="text-[0.9375rem] leading-relaxed text-v3-fg">{item.with}</p>
                </div>
              </article>
            ))}
          </V3Card>
          <p className="v3-body mt-6">Ruka ejecuta los procesos configurados. Tu consultora define criterios, interpreta los resultados y acompaña las decisiones del cliente.</p>
        </CompanySection>

        <CompanySection
          id="datos-y-api"
          headingId="partner-api"
          title={
            <>
              Tus dashboards. Tu metodología. <br className="hidden sm:block" />
              Una base que no armas a mano.
            </>
          }
          lead="La API de Ruka te permite construir análisis propios con los datos de tus clientes. Tu valor no tiene que caber en nuestro dashboard."
        >
          <ol className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]" aria-label="De la operación al análisis de tu consultora">
            {apiFlow.flatMap(({ icon: Icon, title, copy }, index) => [
              index > 0 && (
                <li key={`${title}-arrow`} aria-hidden="true" className="self-center justify-self-center text-v3-accent">
                  <ArrowRight className="hidden md:block" size={20} />
                  <ArrowDown className="md:hidden" size={20} />
                </li>
              ),
              <V3Card as="li" key={title}>
                <Icon className="text-v3-accent" size={24} aria-hidden="true" />
                <h3 className="v3-h3 mt-5">{title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-v3-soft">{copy}</p>
              </V3Card>,
            ])}
          </ol>
          <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-12">
            <p className="v3-body">
              <strong className="v3-strong">El insumo es el punto de unión.</strong> Distintos nombres y formatos pueden relacionarse con un insumo maestro. Así puedes comparar costos por kilo, litro o unidad, no solo totales de facturas.
            </p>
            <p className="v3-body">
              <strong className="v3-strong">Los accesos se acuerdan por cliente.</strong> Definimos los datos, permisos y actualización que necesita tu análisis. La API no da acceso automático a otras cuentas.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-1">
            <a href="#colaboracion" className="v3-text-link">
              Exploremos tu forma de trabajar <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
            </a>
            <V3TextLink to="/desarrolladores">Ver la API y sus permisos</V3TextLink>
          </div>
        </CompanySection>

        <CompanySection
          id="procesos"
          headingId="partner-work"
          title="El dato mejora porque el trabajo se hace."
          lead="No es solo reunir información. Ruka registra compras, cruza documentos y actualiza costos. Mira dónde entra tu criterio."
        >
          <ProcessExplorer />
        </CompanySection>

        <CompanySection
          id="metodologia"
          headingId="partner-roles"
          title={
            <>
              Tu metodología.
              <br /> Nuestra ejecución.
            </>
          }
          aside={
            <>
              <p className="v3-body">Tú conoces el negocio y la forma de trabajar del cliente. Diseñamos contigo qué procesos toma Ruka para sostener tu servicio entre una visita y la siguiente.</p>
              <V3TextLink to="/one" className="mt-3">
                Conoce Ruka One
              </V3TextLink>
            </>
          }
        >
          <dl className="grid gap-4 md:grid-cols-3 lg:gap-6">
            <V3Card>
              <dt className="text-lg font-semibold leading-snug">La relación con el cliente no se improvisa.</dt>
              <dd className="mt-3 text-[0.9375rem] leading-relaxed text-v3-soft">Acordamos quién lo acompaña, quién implementa y quién responde cuando hay una incidencia. Tu asesoría conserva un rol claro.</dd>
            </V3Card>
            <V3Card>
              <dt className="text-lg font-semibold leading-snug">No depende de un solo POS.</dt>
              <dd className="mt-3 text-[0.9375rem] leading-relaxed text-v3-soft">Partimos por los sistemas que usa cada restaurante. Confirmamos qué se puede leer y actualizar antes de ofrecer una solución.</dd>
              <dd className="mt-2">
                <V3TextLink to="/integraciones" className="text-[0.9375rem]">
                  Ver sistemas e integraciones
                </V3TextLink>
              </dd>
            </V3Card>
            <V3Card>
              <dt className="text-lg font-semibold leading-snug">El restaurante mantiene el control.</dt>
              <dd className="mt-3 text-[0.9375rem] leading-relaxed text-v3-soft">Autoriza los accesos y las acciones. Las decisiones de negocio y las excepciones quedan en manos de las personas que definamos.</dd>
            </V3Card>
          </dl>
        </CompanySection>

        <CompanySection
          id="colaboracion"
          headingId="partner-collaboration"
          eyebrow="El primer paso, sin complicarlo"
          title={
            <>
              Un restaurante.
              <br /> Un proceso. Un resultado claro.
            </>
          }
          lead="No necesitas traer toda tu cartera. Elijamos un cliente y un trabajo que hoy se repita a mano."
        >
          <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {collaborationSteps.map(([title, copy], index) => (
              <li key={title} className="border-t border-v3-line-strong pt-5">
                <span className="v3-num text-sm font-semibold text-v3-accent" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold leading-snug">{title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-v3-soft">{copy}</p>
              </li>
            ))}
          </ol>
          <V3Callout className="mt-12 !text-base">
            <p>
              <strong className="v3-strong">El objetivo de la primera conversación:</strong> saber qué proceso vale la pena evaluar y qué necesitamos para hacerlo. Sin contraseñas ni archivos del cliente.
            </p>
          </V3Callout>
          <BriefBuilder />
        </CompanySection>

        <section id="preguntas" className="v3-section !pb-0" aria-labelledby="partner-questions">
          <div className="v3-container">
            <div className="grid gap-8 border-t border-v3-line pt-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
              <div>
                <h2 id="partner-questions" className="v3-h2">
                  Antes de trabajar juntos.
                </h2>
                <p className="v3-body mt-4">Lo que conviene dejar claro desde el principio.</p>
              </div>
              <div className="v3-disclosures">
                {partnerFaqs.map((faq) => (
                  <V3Disclosure key={faq.question} summary={faq.question} className="first:!border-t-0">
                    <p>{faq.answer}</p>
                  </V3Disclosure>
                ))}
              </div>
            </div>

            <section className="v3-next flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between" aria-labelledby="partner-invitation">
              <div>
                <h2 id="partner-invitation" className="v3-h2">
                  Tu próximo cliente puede empezar distinto.
                </h2>
                <p className="v3-body mt-4">Cuéntanos qué quieres mejorar: el trabajo operativo, la base de tu análisis o ambos. Diseñemos el primer caso juntos.</p>
              </div>
              <div className="shrink-0">
                <V3ButtonLink to="/one/contacto">Conversemos</V3ButtonLink>
                <p className="v3-small mt-3 text-v3-muted">30 minutos · Sin compromiso</p>
              </div>
            </section>
          </div>
        </section>
      </div>
    </V3PageShell>
  );
}
