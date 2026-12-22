import { ArrowRight, Check, Layers3, ShieldCheck } from "lucide-react";
import { V3TalkLink } from "@/components/v3/ui/V3Button";

export function BillingTeamwork() {
  return (
    <section
      id="equipo"
      aria-labelledby="billing-team-title"
      className="v3-section"
    >
      <div className="v3-container">
        <header className="v3-section__head">
          <p className="v3-page-head__eyebrow">
            Menos volver a escribir. Más trabajo resuelto.
          </p>
          <h2
            id="billing-team-title"
            className="v3-h2"
          >
            Una venta completa.
            <br />
            Un equipo coordinado.
          </h2>
          <p className="v3-lead v3-section__lead">
            Una factura puede tener muchas líneas y pasar por varias manos. Ruka
            te ayuda a conservar el detalle y a separar quién prepara de quién
            emite.
          </p>
        </header>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="v3-card">
            <p className="flex items-baseline gap-3">
              <strong className="v3-figure !text-v3-accent">
                60
              </strong>
              <span className="font-semibold">ítems por factura</span>
            </p>
            <h3 className="v3-h3 mt-6">
              Toda la venta, línea por línea.
            </h3>
            <p className="v3-body mt-3">
              Incluye hasta 60 productos o servicios en una factura. Revisa
              cantidades, precios e importes antes de emitir, sin resumir todo
              en una sola descripción.
            </p>
            <p className="v3-hint !mt-5">
              Es el límite de líneas por documento, no de facturas por mes.
            </p>
          </article>
          <article className="v3-card">
            <ShieldCheck
              size={36}
              strokeWidth={1.5}
              className="h-9 text-v3-accent md:h-14"
              aria-hidden="true"
            />
            <h3 className="v3-h3 mt-6">
              Compartir el trabajo, no todos los permisos.
            </h3>
            <p className="v3-body mt-3">
              Asigna accesos por empresa. Quien carga una venta no tiene por qué
              poder emitirla ni cambiar la configuración de una integración.
            </p>
            <ul className="mt-6 grid gap-3 text-sm text-v3-soft lg:grid-cols-2">
              {[
                "Preparar documentos",
                "Aprobar y emitir",
                "Mantener catálogo y clientes",
                "Administrar integraciones",
              ].map((label) => (
                <li key={label} className="flex items-start gap-2">
                  <Check
                    size={16}
                    className="mt-0.5 shrink-0 text-v3-accent"
                    aria-hidden="true"
                  />
                  {label}
                </li>
              ))}
            </ul>
          </article>
        </div>
        <div className="v3-card mt-4 flex items-start gap-4">
          <Layers3
            size={24}
            className="mt-1 shrink-0 text-v3-accent"
            aria-hidden="true"
          />
          <div>
            <h3 className="v3-h3">
              ¿Vuelves a vender lo mismo? No partas de cero.
            </h3>
            <p className="v3-body mt-3">
              Reutiliza una venta como punto de partida, ajusta lo que cambió y
              revisa el nuevo documento. Tu catálogo y tus clientes también te
              ahorran volver a cargar los mismos datos.
            </p>
          </div>
        </div>
        <section
          id="mcp"
          aria-labelledby="billing-mcp-title"
          className="v3-card v3-card--panel mt-4 scroll-mt-4 lg:!p-12"
        >
          <div className="grid gap-10 lg:grid-cols-[1fr_.85fr] lg:gap-16">
            <div>
              <p className="v3-page-head__eyebrow">
                Facturación con IA · Integración a coordinar
              </p>
              <h2
                id="billing-mcp-title"
                className="v3-h2 !text-[clamp(1.625rem,2.6vw,2.25rem)] !leading-[1.12]"
              >
                ¿Y si pudieras pedirle la factura a Claude o ChatGPT?
              </h2>
              <p className="v3-body mt-5">
                Ese es el valor de conectar tu asistente al facturador mediante
                MCP: darle acceso a herramientas para trabajar con tus
                documentos, en lugar de recibir instrucciones que después tienes
                que ejecutar a mano.
              </p>
              <p className="v3-body mt-4">
                Revisamos contigo la conexión, las acciones permitidas y cómo
                autorizar la emisión. La disponibilidad depende del conector y
                de la cuenta del asistente; no se activa solo por tener acceso
                al facturador.
              </p>
              <V3TalkLink
                location="billing_mcp"
                variant="ghost"
                className="mt-8"
              >
                Conversemos sobre MCP{" "}
                <ArrowRight className="v3-btn__icon" aria-hidden="true" />
              </V3TalkLink>
            </div>
            <div className="v3-card v3-card--sunk self-center">
              <p className="text-sm font-semibold leading-6 text-v3-accent">
                Ejemplo de una solicitud · No es una demo conectada
              </p>
              <blockquote className="mt-4 text-xl font-medium leading-relaxed tracking-tight text-v3-fg">
                “Prepara la factura de esta venta con los productos del
                catálogo. Muéstrame el detalle antes de emitir.”
              </blockquote>
              <dl className="mt-6 space-y-4 border-t border-v3-line pt-6">
                <div>
                  <dt className="font-semibold text-v3-fg">
                    Tu asistente recibe el encargo.
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-v3-soft">
                    Describe el trabajo en el chat que ya usas.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-v3-fg">
                    La conexión define qué puede hacer.
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-v3-soft">
                    Empresa, permisos y acciones se acuerdan antes de
                    habilitarla.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-v3-fg">
                    Emitir sigue siendo una acción fiscal.
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-v3-soft">
                    No basta con que el chat diga “listo”: el documento y su
                    estado deben comprobarse en el facturador.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
