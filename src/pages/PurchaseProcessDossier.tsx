import { useState } from "react";
import { ArrowRight, Check, Copy, Download } from "lucide-react";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3ButtonLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";

export const purchaseDossierPath = "/procesos/registrar-compras-toteat";
export const purchaseDossierTitle = "Registrar compras en Toteat: guía para tu equipo | Ruka";
export const purchaseDossierDescription = "Qué necesitas para llevar una compra a Toteat: productos, unidades, locales y una hoja para comprobar el resultado con tu equipo.";
const shareUrl = `https://www.ruka.ai${purchaseDossierPath}`;

const preparation = [
  ["Detalle de la compra", "La factura con sus productos, cantidades y precios, junto al registro de lo que recibiste.", "Compras"],
  ["Productos y unidades", "La equivalencia aprobada entre el producto de origen y el del destino. Una caja no equivale por sí sola a kilos.", "Catálogo y operación"],
  ["Local y fechas", "Dónde debe registrarse cada línea y qué fechas corresponden.", "Administración"],
  ["Responsables", "Quién resuelve una diferencia y quién confirma que la compra quedó bien registrada.", "Tu equipo"],
];
const acceptance = [
  ["Productos y cantidades", "Compara lo recibido con lo registrado. Revisa las unidades: dos cajas no son necesariamente dos kilos."],
  ["Local y fecha", "Confirma que la compra corresponde al local y al período correctos, especialmente si operas con varias sucursales."],
  ["Diferencias pendientes", "Deja claro qué falta resolver, quién se hará cargo y qué información necesita para hacerlo."],
  ["Registro final", "Revisa la compra en Toteat antes de darla por cerrada. Si no sabes si una carga llegó, confírmalo antes de repetirla."],
];
const decisionFields = [
  "Trabajo manual que queremos retirar",
  "Dónde llega hoy la factura y su detalle",
  "Destino, local y responsable del proceso",
  "Equivalencias que falta aprobar",
  "Cómo confirmamos lo recibido",
  "Diferencias habituales y quién las resuelve",
  "Cómo comprobamos el registro en Toteat",
  "Primer paso y responsable",
];

const splitClass = "grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16";

/** On paper the guide switches to the light tokens of the system and leaves out everything that only works on screen. */
const printStyles = `@media print {
  html:has(.process-dossier), .v3-root:has(.process-dossier) {
    --v3-bg: white; --v3-bg-raise: white; --v3-bg-sunk: white;
    --v3-fg: var(--v3-paper-ink); --v3-fg-soft: var(--v3-paper-soft); --v3-fg-muted: var(--v3-paper-soft);
    --v3-line: var(--v3-paper-line); --v3-line-strong: var(--v3-paper-line-strong); --v3-control: var(--v3-paper-line-strong);
    --v3-brand-soft: var(--v3-paper-accent); --v3-window-shadow: none;
    color-scheme: light;
  }
  html:has(.process-dossier), html:has(.process-dossier) body { background: white !important; }
  body:has(.process-dossier) #root > :not(:has(.process-dossier)) { display: none !important; }
  .v3-root:has(.process-dossier) > :not(.v3-main), .process-dossier .dossier-screen { display: none !important; }
  .process-dossier.v3-page { padding: 0 !important; }
  .process-dossier.v3-page::before, .process-dossier.v3-page::after { display: none; }
  .process-dossier > .v3-container { max-width: none; padding: 0; font-size: 10pt; }
  .process-dossier header { margin: 0 !important; padding: 0 0 18pt !important; }
  .process-dossier h1 { font-size: 28pt !important; }
  .process-dossier h2 { font-size: 19pt !important; break-after: avoid; }
  .process-dossier section { margin: 0 !important; padding: 18pt 0 !important; }
  .process-dossier p { font-size: 10pt !important; line-height: 1.55 !important; }
  .process-dossier .v3-card { padding: 12pt; background: none; }
  .process-dossier ol { grid-template-columns: 1fr 1fr; }
  .process-dossier figure, .process-dossier li, .process-dossier tr, .process-dossier .v3-card { break-inside: avoid; }
  .process-dossier .decision-sheet { break-before: page; }
  .process-dossier .decision-field { min-height: 48pt; }
  .process-dossier .dossier-print-url { display: block !important; overflow-wrap: anywhere; }
}`;

export default function PurchaseProcessDossier() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "fallback">("idle");
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState("copied");
    } catch {
      setCopyState("fallback");
    }
  }
  return (
    <V3PageShell
      stickyAction={false}
      seo={<MarketingSeo path={purchaseDossierPath} title={purchaseDossierTitle} description={purchaseDossierDescription} name="Registrar compras en Toteat" />}
    >
      <style>{printStyles}</style>
      <div className="process-dossier v3-page">
        {/* scripts/generate-process-dossier-pdf.py reads this element: one header and four sections as direct children. */}
        <div id="dossier-main" className="v3-container">
          <V3PageHead
            trail={
              <V3Trail
                className="dossier-screen"
                parents={[{ label: "Ruka", to: "/" }, { label: "Integraciones", to: "/integraciones" }, { label: "Ruka y Toteat", to: "/integraciones/toteat" }]}
                current="Registrar compras en Toteat"
              />
            }
            eyebrow="Guía de compras · Ruka y Toteat"
            title="Llevar una compra a Toteat sin volver a ingresarla a mano."
            lead="Si tu equipo vuelve a digitar cada compra en el POS, empieza por ordenar ese recorrido. Esta guía te ayuda a identificar los datos, las equivalencias y las revisiones que necesitas."
            aside={
              <V3Card as="aside" variant="panel" className="lg:ml-auto lg:max-w-md" aria-label="Qué encontrarás en esta guía">
                <p className="font-semibold text-v3-fg">Para trabajar con tu equipo</p>
                <p className="v3-body mt-3">Qué preparar, qué revisar y una hoja para organizar tu proceso. Descárgala o compártela con quien lleva las compras.</p>
              </V3Card>
            }
          >
            <div className="dossier-screen v3-page-head__actions !gap-3">
              <a href="#hoja-decision" className="v3-btn">
                Ir a la hoja de decisión <ArrowRight className="v3-btn__icon" strokeWidth={2.25} aria-hidden="true" />
              </a>
              <button type="button" onClick={copyLink} className="v3-btn v3-btn--ghost">
                {copyState === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copyState === "copied" ? "Enlace copiado" : "Copiar enlace"}
              </button>
              <a href="/expedientes/registrar-compras-toteat.pdf" download className="v3-text-link sm:ml-3">
                <Download size={16} aria-hidden="true" /> Descargar PDF
              </a>
            </div>
            <p role="status" aria-live="polite" className="dossier-screen v3-small mt-3 text-v3-muted">{copyState === "copied" ? "Puedes compartir la guía con tu equipo." : copyState === "fallback" ? "No pudimos copiarlo. Selecciona el enlace de abajo para compartirlo." : "Sin registro. Puedes compartirlo o imprimirlo."}</p>
            {copyState === "fallback" && <input aria-label="Enlace para compartir" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} className="dossier-screen v3-input mt-3 max-w-xl" />}
            <p className="dossier-print-url hidden">{shareUrl}</p>
          </V3PageHead>

          <section className={`v3-block ${splitClass}`} aria-labelledby="scope-title">
            <div>
              <h2 id="scope-title" className="v3-h2">Empieza por una compra.</h2>
            </div>
            <div>
              <p className="v3-body">Toma una compra habitual y sigue su recorrido: dónde llega la factura, quién revisa lo recibido y cómo termina registrada en Toteat. Ahí aparecen los pasos que tu equipo repite a mano.</p>
              <p className="v3-lead mt-6 font-medium !text-v3-fg">La meta: que cada producto quede registrado con la cantidad, la unidad y el local que corresponden.</p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <V3Card>
                  <h3 className="font-semibold text-v3-fg">Lo que se repite</h3>
                  <p className="v3-body mt-2">Copiar productos, convertir unidades y volver a ingresar cantidades. Anota qué pasos podrías dejar de hacer una vez definidas las reglas.</p>
                </V3Card>
                <V3Card variant="dashed">
                  <h3 className="font-semibold text-v3-fg">Lo que necesita una decisión</h3>
                  <p className="v3-body mt-2">Un producto nuevo, una entrega incompleta o una unidad desconocida. Define quién lo resuelve antes de continuar.</p>
                </V3Card>
              </div>
              <p className="v3-body mt-8">Ruka puede enviar compras a Toteat en operaciones habilitadas. Revisamos contigo el acceso y la relación entre productos, unidades y locales para definir el alcance de tu operación.</p>
            </div>
          </section>

          <section className="v3-block" aria-labelledby="detail-title">
            <div className={splitClass}>
              <div>
                <h2 id="detail-title" className="v3-h2">La factura y lo que recibes no siempre coinciden.</h2>
                <p className="v3-body mt-5">Una entrega puede llegar incompleta o con otra cantidad. Conviene resolver esa diferencia antes de preparar el registro.</p>
              </div>
              <figure>
                <a href="/assets/process-evidence/recepcion-demo.jpg" className="v3-shot block rounded-v3-lg" aria-label="Abrir captura de recepción en tamaño completo"><img src="/assets/process-evidence/recepcion-demo.jpg" width="840" height="315" loading="lazy" alt="Demo de recepción: tomate cherry, esperado 16 kilos, y queso mantecoso, esperado 22 kilos, con campos de cantidad recibida e incidencia." className="h-auto w-full" /></a>
                <figcaption className="v3-small mt-4 text-v3-muted">Recepción de productos en <a href="https://prueba.ruka.ai" className="text-v3-accent underline underline-offset-4">la demo de Ruka</a>, con datos de ejemplo. Puedes abrir la imagen para ver el detalle.</figcaption>
              </figure>
            </div>
            <dl className="mt-12 border-t border-v3-line lg:mt-16">
              {preparation.map(([title, detail, owner]) => (
                <div key={title} className="grid gap-2 border-b border-v3-line py-6 md:grid-cols-[13rem_minmax(0,1fr)_12rem] md:gap-8 lg:grid-cols-[16rem_minmax(0,1fr)_16rem] lg:gap-12">
                  <dt className="font-semibold text-v3-fg">{title}</dt>
                  <dd className="v3-body">{detail}</dd>
                  <dd className="v3-small pt-0.5 text-v3-accent">Confirma: {owner}</dd>
                </div>
              ))}
            </dl>
            <p className="v3-small mt-6 max-w-[70ch] text-v3-muted">No envíes contraseñas ni facturas de clientes por un formulario público. La primera conversación puede hacerse sin ellas.</p>
          </section>

          <section className="v3-block" aria-labelledby="acceptance-title">
            <h2 id="acceptance-title" className="v3-h2">Antes de dar la compra por cerrada.</h2>
            <p className="v3-body mt-5">Estas cuatro revisiones te ayudan a encontrar diferencias a tiempo y evitar que otra persona tenga que reconstruir la compra después.</p>
            <ol className="mt-10 grid gap-4 md:grid-cols-2">
              {acceptance.map(([title, text], index) => (
                <V3Card as="li" key={title}>
                  <span className="v3-num text-sm font-semibold text-v3-accent">0{index + 1}</span>
                  <h3 className="v3-h3 mt-3">{title}</h3>
                  <p className="v3-body mt-3">{text}</p>
                </V3Card>
              ))}
            </ol>
            <p className="v3-small mt-6 max-w-[70ch] text-v3-muted">Si queda una diferencia, conserva la referencia de la factura y deja una nota clara para quien la resolverá.</p>
          </section>

          <section id="hoja-decision" className="decision-sheet v3-block" aria-labelledby="decision-title">
            <h2 id="decision-title" className="v3-h2">La hoja de decisión.</h2>
            <p className="v3-body mt-5">Descarga la guía y completen esta hoja con una compra habitual. Les servirá para acordar qué trabajo quieren automatizar y qué necesitan resolver primero.</p>
            <V3Card variant="panel" className="mt-10 !py-2">
              <dl className="grid gap-x-12 sm:grid-cols-2">
                {decisionFields.map((field) => (
                  <div key={field} className="decision-field min-h-28 border-b border-v3-control py-5 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
                    <dt className="v3-small font-semibold text-v3-fg">{field}</dt>
                    <dd className="sr-only">Por definir con el responsable del proceso.</dd>
                  </div>
                ))}
              </dl>
            </V3Card>
            <p className="v3-lead mt-10 font-medium !text-v3-fg">No necesitas tener todas las respuestas para conversar. Partimos por el trabajo que hoy hace tu equipo.</p>
            <div className="dossier-screen v3-next !mt-12 flex flex-col items-start gap-7 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
              <p className="v3-lead">¿Quieres llevar este proceso a Ruka? Cuéntanos cómo registras tus compras y revisamos juntos el siguiente paso.</p>
              <V3ButtonLink to="/register" className="shrink-0">
                Agendar 30 min
              </V3ButtonLink>
            </div>
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}
