import { useState } from "react";
import {
  ArrowRight,
  Calculator,
  FileCheck2,
  BookOpen,
  Cable,
  Search,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  ResourceLayout,
  resourceLinkClass,
} from "@/components/resources/ResourceLayout";
import { toolHeading } from "@/components/resources/ToolActions";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { ToolDirectory } from "@/components/resources/ToolDirectory";
import { siiExchangePath } from "@/content/siiExchange";

const groups = [
  {
    id: "calcular",
    icon: Calculator,
    title: "Ponle números a una compra.",
    lead: "Herramientas gratuitas. Tus datos se quedan en el navegador.",
    items: [
      {
        title: "Costo por kilo, litro o unidad",
        text: "Lleva cajas, bolsas y formatos distintos a una misma unidad de comparación.",
        href: "/herramientas/costo-unitario",
        label: "Calcular costo",
      },
      {
        title: "Variación de costos",
        text: "Compara dos compras con distinto formato, IVA o descuento. Mira qué cambió de verdad.",
        href: "/herramientas/variacion-costos",
        label: "Comparar compras",
      },
      {
        title: "Margen y markup",
        text: "Distingue margen sobre venta de recargo sobre costo. Calcula ambos y un precio objetivo.",
        href: "/herramientas/margen-markup",
        label: "Calcular margen",
      },
    ],
  },
  {
    id: "revisar",
    icon: FileCheck2,
    title: "Encuentra lo que no cuadra.",
    lead: "De la factura al pago, sin perder de vista lo recibido.",
    items: [
      {
        title: "Correo de intercambio SII",
        text: "Consulta por RUT dónde enviar el XML de una factura electrónica.",
        href: siiExchangePath,
        label: "Consultar correo",
      },
      {
        title: "Identificar un proveedor",
        text: "Busca por marca, razón social o RUT y revisa el canal oficial antes de registrar la compra.",
        href: "/proveedores",
        label: "Abrir directorio",
      },
      {
        title: "Recepción, documentos y SII",
        text: "Separa el control operativo de los eventos tributarios. Revisa ejemplos y fuentes oficiales.",
        href: "/guias/compras",
        label: "Explorar las guías",
      },
      {
        title: "Factura, orden y recepción",
        text: "Carga tus CSV, revisa las diferencias y descarga el resultado de la comparación.",
        href: "/herramientas/conciliar-factura-orden-recepcion",
        label: "Abrir conciliador",
      },
      {
        title: "Preparar la nómina del banco",
        text: "Qué revisar antes de generar el archivo para pagar a tus proveedores.",
        href: "/blog/nomina-pagos-proveedores-banco",
        label: "Leer la guía",
      },
    ],
  },
  {
    id: "conectar",
    icon: Cable,
    title: "Trabaja con tus sistemas.",
    lead: "Entiende dónde encaja cada conexión antes de implementarla.",
    items: [
      {
        title: "Desarrolladores e integradores",
        text: "Compras, clasificación, documentos y webhooks para tu ERP o tu propio dashboard.",
        href: "/desarrolladores",
        label: "Explorar la API",
      },
      {
        title: "Explorar integraciones",
        text: "SII, sistemas de gestión, POS y otras fuentes de tu operación.",
        href: "/integraciones",
        label: "Ver conexiones",
      },
      {
        title: "Registrar compras en Toteat",
        text: "Qué información preparar, cómo revisar equivalencias y dónde controlar el resultado.",
        href: "/procesos/registrar-compras-toteat",
        label: "Ver el proceso",
      },
    ],
  },
  {
    id: "entender",
    icon: BookOpen,
    title: "Decide qué automatizar primero.",
    lead: "Guías para bajar una idea a un proceso concreto.",
    items: [
      {
        title: "Qué hay de nuevo",
        text: "Los recursos y mejoras publicados, con un enlace directo para usarlos.",
        href: "/novedades",
        label: "Ver novedades",
      },
      {
        title: "Aprender a usar Ruka",
        text: "Pasos, requisitos y qué hacer si algo no cuadra: compras, recepción, insumos, pagos y facturación.",
        href: "/ayuda",
        label: "Abrir centro de ayuda",
      },
      {
        title: "Emitir con RukaFactura",
        text: "Prepara documentos, revisa importes y conoce los requisitos de tu empresa antes de emitir.",
        href: "/productos/facturacion-electronica",
        label: "Conocer el facturador",
      },
      {
        title: "Comparar soluciones",
        text: "Ruka y Tupana, Excel o automatización, OCR o un proceso completo. Elige según el trabajo pendiente.",
        href: "/comparar",
        label: "Explorar comparaciones",
      },
      {
        title: "Excel o registro automático",
        text: "Qué cambia cuando el registro de compras deja de depender de una planilla manual.",
        href: "/blog/registro-compras-excel-vs-automatizacion",
        label: "Comparar enfoques",
      },
      {
        title: "OCR no es registro automático",
        text: "Leer una factura y dejarla bien registrada son tareas distintas. Revisa qué falta entre ambas.",
        href: "/blog/ocr-facturas-vs-registro-automatico",
        label: "Leer la guía",
      },
    ],
  },
];

export default function Resources() {
  const [query, setQuery] = useState("");
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const aliases: Record<string, string> = {
    "/herramientas/costo-unitario":
      "kg kilo kilos gramo gramos litro litros unidades caja bolsa saco IVA neto",
    "/herramientas/variacion-costos":
      "subida ahorro aumento proveedor formatos diferencia porcentaje",
    "/herramientas/margen-markup":
      "rentabilidad ganancia utilidad precio venta recargo porcentaje",
    "/herramientas/conciliar-factura-orden-recepcion":
      "conciliar conciliacion excel planillas archivos csv diferencias",
  };
  const filtered = groups.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      terms.every((term) =>
        normalize(
          `${item.title} ${item.text} ${item.label} ${group.id} ${aliases[item.href] || ""}`,
        ).includes(term),
      ),
    ),
  }));
  const count = filtered.reduce(
    (total, group) => total + group.items.length,
    0,
  );
  const hasTools = filtered.some((group) =>
    group.items.some(
      (item) =>
        item.href.startsWith("/herramientas/") && item.href !== siiExchangePath,
    ),
  );
  return (
    <ResourceLayout
      catalog
      path="/recursos"
      title="Recursos para compras, costos y automatización | Ruka"
      heading="Resuelve una tarea. Sigue con tu operación."
      description="Calculadoras, guías y ejemplos para entender tus costos, revisar compras y conectar los sistemas que ya usas."
      eyebrow="Recursos de Ruka"
    >
      <div className="mb-10 grid gap-x-8 gap-y-3 border-y border-v3-line py-4 lg:mb-12 lg:grid-cols-[1fr_420px] lg:items-center">
        <nav aria-label="Tareas" className="flex flex-wrap gap-x-7 gap-y-1">
          {groups.map((group) => (
            <a
              href={`#${group.id}`}
              key={group.id}
              onClick={() => setQuery("")}
              className={resourceLinkClass}
            >
              {group.id[0].toUpperCase() + group.id.slice(1)}
            </a>
          ))}
        </nav>
        <div>
          <label htmlFor="resource-search" className="sr-only">
            Buscar un recurso
          </label>
          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-[15px] text-v3-muted"
            />
            <input
              id="resource-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Busca una tarea: costos, API, recepción…"
              className={`v3-input !pl-11 ${query ? "!pr-12" : "!pr-3"} [&::-webkit-search-cancel-button]:appearance-none`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpiar búsqueda"
                className="absolute right-0.5 top-0.5 grid size-11 place-items-center rounded-v3-md text-v3-soft hover:text-v3-fg"
              >
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
      {query && (
        <p role="status" className="mb-6 text-sm text-v3-soft">
          {count} {count === 1 ? "recurso encontrado" : "recursos encontrados"}
        </p>
      )}
      {count === 0 && (
        <V3Card as="section" variant="dashed">
          <h2 className="v3-h3">No encontramos esa tarea.</h2>
          <p className="v3-body mt-3">
            Prueba con compras, costos o facturación, o vuelve a explorar todas
            las categorías.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="v3-btn v3-btn--ghost mt-5"
          >
            Ver todos los recursos
          </button>
        </V3Card>
      )}
      <ToolDirectory
        paths={filtered.flatMap((group) =>
          group.items.map((item) => item.href),
        )}
      />
      <div
        className={
          hasTools
            ? undefined
            : "[&>section:first-child]:!mt-0 [&>section:first-child]:!border-t-0 [&>section:first-child]:!pt-0"
        }
      >
        {filtered
          .map((group) => ({
            ...group,
            items: group.items.filter(
              (item) =>
                item.href === siiExchangePath ||
                !item.href.startsWith("/herramientas/"),
            ),
          }))
          .filter((group) => group.items.length > 0)
          .map(({ id, icon: Icon, title, lead, items }) => (
            <section
              key={id}
              id={id}
              className="v3-block grid scroll-mt-20 gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.6fr)]"
            >
              <header>
                <Icon
                  size={24}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="text-v3-accent"
                />
                <h2 className={`${toolHeading} mt-4 max-w-[16ch]`}>{title}</h2>
                <p className="v3-body mt-3 max-w-[36ch]">{lead}</p>
              </header>
              <ul className="v3-card v3-card--flush divide-y divide-v3-line self-start">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className="group grid gap-x-8 gap-y-3 px-5 py-5 transition-colors duration-150 hover:bg-v3-wash focus-visible:!-outline-offset-2 motion-reduce:transition-none sm:px-7 sm:py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
                    >
                      <div>
                        <h3 className="text-lg font-semibold leading-snug tracking-[-0.012em] text-v3-fg">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 max-w-[54ch] text-[15px] leading-6 text-v3-soft">
                          {item.text}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-v3-accent">
                        {item.label}
                        <ArrowRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </ResourceLayout>
  );
}
