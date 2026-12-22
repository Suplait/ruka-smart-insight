import { ArrowUpRight, Search } from "lucide-react";
import { useState } from "react";
import { Helmet } from "react-helmet";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure, V3Prose } from "@/components/v3/ds/V3Reading";
import { V3Badge, V3Callout, V3Card, V3CardLink } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { V3Cta } from "@/components/v3/ui/V3Button";
import { V3Section } from "@/components/v3/ui/V3Section";
import { CodeExample } from "@/components/resources/CodeExample";

const COLORS = [
  { name: "bg", use: "La página", css: "--v3-bg" },
  { name: "raise", use: "Panel, tarjeta de trabajo", css: "--v3-bg-raise" },
  { name: "sunk", use: "Campo, código, inserto", css: "--v3-bg-sunk" },
  { name: "wash", use: "Selección, aviso", css: "--v3-brand-wash" },
  { name: "line", use: "Línea fina", css: "--v3-line" },
  { name: "line-strong", use: "Borde de panel", css: "--v3-line-strong" },
  { name: "control", use: "Borde de un campo", css: "--v3-control" },
  { name: "fg", use: "Títulos", css: "--v3-fg" },
  { name: "soft", use: "Texto", css: "--v3-fg-soft" },
  { name: "muted", use: "Texto secundario, desde 13 px", css: "--v3-fg-muted" },
  { name: "brand", use: "La acción principal", css: "--v3-brand" },
  { name: "accent", use: "Enlace, icono, énfasis", css: "--v3-brand-soft" },
  { name: "ok", use: "Listo", css: "--v3-ok" },
  { name: "warn", use: "Por revisar", css: "--v3-warn" },
  { name: "danger", use: "Error", css: "--v3-danger" },
] as const;

const ANCHORS = [
  { id: "color", label: "Color" },
  { id: "tipografia", label: "Tipografía" },
  { id: "acciones", label: "Acciones" },
  { id: "superficies", label: "Superficies" },
  { id: "formularios", label: "Formularios" },
  { id: "lectura", label: "Lectura" },
] as const;

/** Living reference of the design system. Development only (see App.tsx). */
export default function DesignSystem() {
  const [tab, setTab] = useState("Compras");
  return (
    <V3PageShell
      stickyAction={false}
      pageLinks={ANCHORS}
      seo={
        <Helmet>
          <title>Design system | Ruka.ai</title>
          <meta name="robots" content="noindex, nofollow, noarchive" />
        </Helmet>
      }
    >
      <div className="v3-page !pb-0">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Design system" />}
            title={
              <>
                Una sala oscura. <em className="v3-accent">El producto, encendido.</em>
              </>
            }
            lead="Las piezas con las que se arma cada página del sitio. Las reglas están en docs/design-system.md."
          />
        </div>
      </div>

      <V3Section id="color" title="Color" lead="Clases de Tailwind: bg-v3-raise, text-v3-soft, border-v3-line.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COLORS.map((color) => (
            <li key={color.name}>
              <span aria-hidden="true" className="block h-20 rounded-v3-md border border-v3-line" style={{ background: `var(${color.css})` }} />
              <p className="mt-3 text-sm font-semibold text-v3-fg">{color.name}</p>
              <p className="text-sm text-v3-muted">{color.use}</p>
            </li>
          ))}
        </ul>
      </V3Section>

      <V3Section id="tipografia" title="Tipografía" lead="Figtree, peso 600 en títulos y 400 en texto.">
        <div className="grid gap-8">
          {(["v3-display", "v3-h1", "v3-h2", "v3-h3", "v3-lead", "v3-body", "v3-small", "v3-micro"] as const).map((name) => (
            <div key={name} className="grid gap-2 border-b border-v3-line pb-8 md:grid-cols-[140px_1fr]">
              <code className="text-sm text-v3-accent">{name}</code>
              <p className={name}>Tus compras, en orden.</p>
            </div>
          ))}
        </div>
      </V3Section>

      <V3Section id="acciones" title="Acciones" lead="Una acción sólida por vista. Las demás son fantasma o texto.">
        <div className="flex flex-wrap items-center gap-5">
          <V3Cta location="design_system" />
          <V3ButtonLink to="/recursos">Navegar en el sitio</V3ButtonLink>
          <V3ButtonLink to="/recursos" variant="ghost">
            Secundaria
          </V3ButtonLink>
          <button type="button" className="v3-btn" disabled>
            Deshabilitada
          </button>
          <V3TextLink to="/recursos">Enlace de texto</V3TextLink>
        </div>
      </V3Section>

      <V3Section id="superficies" title="Superficies">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <V3Card>
            <h3 className="v3-h3">Tarjeta</h3>
            <p className="mt-2 text-v3-soft">Contenido de lectura.</p>
          </V3Card>
          <V3Card variant="panel">
            <h3 className="v3-h3">Panel</h3>
            <p className="mt-2 text-v3-soft">Herramientas y formularios.</p>
          </V3Card>
          <V3Card variant="dashed">
            <h3 className="v3-h3">Límite</h3>
            <p className="mt-2 text-v3-soft">Lo pendiente o lo que no hace.</p>
          </V3Card>
          <V3CardLink to="/recursos">
            <h3 className="v3-h3 flex items-center justify-between">
              Enlace <ArrowUpRight aria-hidden="true" size={18} />
            </h3>
            <p className="mt-2 text-v3-soft">Toda la tarjeta navega.</p>
          </V3CardLink>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <V3Callout title="Antes de empezar">Ten a mano la factura y la orden de compra.</V3Callout>
          <V3Callout tone="ok" title="Quedó listo">Las cantidades coinciden.</V3Callout>
          <V3Callout tone="warn" title="Por revisar">El precio subió 6% desde la última compra.</V3Callout>
          <V3Callout tone="danger" title="No se pudo leer">El archivo no tiene la columna «total».</V3Callout>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <V3Badge>Ejemplo</V3Badge>
          <V3Badge tone="ok">Listo</V3Badge>
          <V3Badge tone="warn">Por revisar</V3Badge>
          <V3Badge tone="danger">Rechazada</V3Badge>
          <V3Badge tone="neutral">Pendiente</V3Badge>
        </div>
      </V3Section>

      <V3Section id="formularios" title="Formularios">
        <V3Card variant="panel" className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="v3-label" htmlFor="ds-company">
              Empresa
            </label>
            <input id="ds-company" className="v3-input" placeholder="Café Andes" aria-describedby="ds-company-hint" />
            <p id="ds-company-hint" className="v3-hint">
              Como aparece en tus facturas.
            </p>
          </div>
          <div>
            <label className="v3-label" htmlFor="ds-rut">
              RUT
            </label>
            <input id="ds-rut" className="v3-input" defaultValue="76.123" aria-invalid="true" aria-describedby="ds-rut-hint" />
            <p id="ds-rut-hint" data-tone="danger" className="v3-hint">
              Revisa el dígito verificador.
            </p>
          </div>
          <div>
            <label className="v3-label" htmlFor="ds-unit">
              Unidad
            </label>
            <select id="ds-unit" className="v3-input">
              <option>Kilo</option>
              <option>Litro</option>
            </select>
          </div>
          <div>
            <p className="v3-label">Área</p>
            <div className="v3-seg" role="group" aria-label="Área">
              {["Compras", "Costos", "Pagos"].map((name) => (
                <button key={name} type="button" aria-pressed={tab === name} className="v3-seg__item" onClick={() => setTab(name)}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <label className="relative block md:col-span-2">
            <span className="v3-label">Buscar</span>
            <Search aria-hidden="true" size={18} className="absolute bottom-[15px] left-4 text-v3-muted" />
            <input type="search" className="v3-input !pl-11" placeholder="Nombre o RUT" />
          </label>
        </V3Card>
      </V3Section>

      <V3Section id="lectura" title="Lectura">
        <div className="grid gap-10 lg:grid-cols-2">
          <V3Prose>
            <h2>Qué revisar en una factura</h2>
            <p>
              Compara el <strong>precio unitario</strong> con tu última compra y usa la{" "}
              <a href="/herramientas/variacion-costos">calculadora de variación</a> si cambió el formato.
            </p>
            <ul>
              <li>Cantidad recibida</li>
              <li>Unidad de compra</li>
            </ul>
          </V3Prose>
          <div className="v3-disclosures self-start">
            <V3Disclosure summary="¿Tengo que cambiar mi facturador?" open>
              No. Sigues emitiendo donde ya lo haces.
            </V3Disclosure>
            <V3Disclosure summary="¿Necesito tarjeta?">No para probar.</V3Disclosure>
          </div>
          <div className="v3-table-wrap">
            <table className="v3-table">
              <thead>
                <tr>
                  <th scope="col">Insumo</th>
                  <th scope="col">Antes</th>
                  <th scope="col">Ahora</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Harina</th>
                  <td>$890</td>
                  <td>$945</td>
                </tr>
                <tr>
                  <th scope="row">Aceite</th>
                  <td>$1.650</td>
                  <td>$1.610</td>
                </tr>
              </tbody>
            </table>
          </div>
          <CodeExample label="Consulta de compras" code={'curl "https://api.ruka.ai/v1/purchases" \\\n  -H "Authorization: Bearer $RUKA_API_KEY"'} />
        </div>
      </V3Section>
    </V3PageShell>
  );
}
