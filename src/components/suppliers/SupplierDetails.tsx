import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import type { SupplierProfile } from "@/types/supplier";
import {
  supplierDate,
  supplierFaqs,
  supplierSourceMonth,
} from "@/utils/supplierPresentation";
import { sourceCaption, supplierSearchText } from "@/utils/supplierWorkspace";
import {
  SupplierDownload,
  supplierButton,
  supplierInput,
} from "./SupplierActions";
import { supplierHeading, supplierLink, supplierSection } from "./supplierStyles";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Badge, V3Card } from "@/components/v3/ds/V3Surface";

export function SupplierSectionNav({ profile }: { profile: SupplierProfile }) {
  const [active, setActive] = useState("identidad");
  const sections = [
    ["identidad", "Identificación"],
    ["contacto-proveedor", "Contacto"],
    ["compra", "Revisar compra"],
    ...(profile.registry ? [["actividades", "Actividades"]] : []),
    ...(profile.registry?.annual ? [["ubicacion", "Ubicación"]] : []),
    ["preguntas", "Preguntas"],
    ["fuentes", "Fuentes"],
  ];
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-120px 0px -55% 0px", threshold: 0 },
    );
    document
      .querySelectorAll("[data-supplier-section]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [profile.slug]);
  const navigation = (
    <nav
      aria-label="En esta ficha"
      className="max-lg:border-t max-lg:border-v3-line max-lg:p-4"
    >
      {sections.map(([id, label]) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? "location" : undefined}
          onClick={() => setActive(id)}
          className="v3-toc__link !flex min-h-11 items-center"
        >
          {label}
        </a>
      ))}
    </nav>
  );
  return (
    <>
      <div className="hidden lg:block">{navigation}</div>
      <details className="group rounded-v3-md border border-v3-line-strong bg-v3-raise lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-v3-md px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          Ir a una sección{" "}
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="text-v3-accent group-open:rotate-180"
          />
        </summary>
        {navigation}
      </details>
    </>
  );
}

export function SupplierActivities({ profile }: { profile: SupplierProfile }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("code");
  const [expanded, setExpanded] = useState(false);
  const registry = profile.registry;
  if (!registry) return null;
  const filtered = registry.activities
    .filter((a) =>
      supplierSearchText(`${a.code} ${a.description}`).includes(
        supplierSearchText(query),
      ),
    )
    .slice()
    .sort((a, b) =>
      sort === "date"
        ? (b.registeredAt ?? "").localeCompare(a.registeredAt ?? "") ||
          a.code.localeCompare(b.code)
        : a.code.localeCompare(b.code),
    );
  const source =
    profile.sources.find((s) => /ACTECOS/i.test(s.url)) ??
    profile.sources.find((s) => s.supports === "activity");
  const item = (activity: (typeof filtered)[number]) => (
    <li
      key={activity.code}
      className="grid gap-2 border-b border-v3-line py-4 last:border-b-0 sm:grid-cols-[84px_1fr] sm:gap-5"
    >
      <V3Badge tone="neutral" className="self-start tabular-nums">{activity.code}</V3Badge>
      <div>
        <p className="font-medium leading-6 text-v3-fg">
          {activity.description}
        </p>
        <p className="mt-1 text-sm leading-6 text-v3-muted">
          {activity.registeredAt ? (
            <>
              Fecha informada:{" "}
              <time dateTime={activity.registeredAt}>
                {supplierDate(activity.registeredAt)}
              </time>
            </>
          ) : (
            "Sin fecha informada para esta actividad."
          )}
        </p>
      </div>
    </li>
  );
  const expandedNow = expanded;
  return (
    <section id="actividades" data-supplier-section className={supplierSection}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className={supplierHeading}>Actividades registradas</h2>
        <span className="text-sm tabular-nums text-v3-soft">
          {registry.activities.length} en nómina
        </span>
      </div>
      <p className="v3-body mt-3">
        Declaradas ante el SII en la nómina de{" "}
        {supplierSourceMonth(registry.sourceDate)}. Son antecedentes
        tributarios, no un catálogo de lo que puedes comprar hoy.
      </p>
      {registry.activities.length > 3 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <label
              htmlFor="supplier-activity-search"
              className="v3-label"
            >
              Buscar actividad o código
            </label>
            <div className="relative">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-v3-muted"
              />
              <input
                id="supplier-activity-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setExpanded(true);
                }}
                className={`${supplierInput} !pl-11`}
                placeholder="Ej.: bebidas o 463020"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="supplier-activity-sort"
              className="v3-label"
            >
              Ordenar por
            </label>
            <select
              id="supplier-activity-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setExpanded(true);
              }}
              className={supplierInput}
            >
              <option value="code">Código</option>
              <option value="date">Fecha más reciente</option>
            </select>
          </div>
        </div>
      )}
      {(query || sort !== "code") && (
        <p role="status" className="mt-3 text-sm text-v3-soft">
          {filtered.length} de {registry.activities.length} actividades
        </p>
      )}
      {!filtered.length ? (
        <V3Card variant="dashed" className="mt-5">
          <p className="font-medium">No hay actividades con esa búsqueda.</p>
          <button
            type="button"
            className={`${supplierButton} mt-3`}
            onClick={() => setQuery("")}
          >
            Limpiar búsqueda de actividades
          </button>
        </V3Card>
      ) : (
        <>
          <ul className="mt-4">{filtered.slice(0, 3).map(item)}</ul>
          {filtered.length > 3 && (
            <details
              open={expandedNow}
              onToggle={(e) => {
                setExpanded(e.currentTarget.open);
              }}
              className="group"
            >
              <summary
                className={`${supplierButton} mt-2 w-fit list-none [&::-webkit-details-marker]:hidden`}
              >
                {expandedNow
                  ? "Ocultar actividades adicionales"
                  : `Ver las ${filtered.length} actividades`}
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <ul>{filtered.slice(3).map(item)}</ul>
            </details>
          )}
        </>
      )}
      <div className="mt-6 flex flex-wrap items-start gap-x-6 gap-y-3">
        {source && (
          <a
            className={supplierLink}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Consultar nómina fuente
            <ArrowUpRight size={14} aria-hidden="true" />
            <span className="sr-only"> (abre otra pestaña)</span>
          </a>
        )}
        <SupplierDownload
          rows={[
            [
              "RUT",
              "Código",
              "Actividad",
              "Fecha informada",
              "Nómina",
              "Fuente",
            ],
            ...registry.activities.map((a) => [
              profile.rut,
              a.code,
              a.description,
              a.registeredAt ?? "Sin fecha",
              registry.sourceDate,
              source?.url ?? "Consultar fuentes de la ficha",
            ]),
          ]}
          filename={`ruka-${profile.rut}-actividades.csv`}
          label="Descargar actividades CSV"
        />
      </div>
    </section>
  );
}

export function SupplierQuestions({ profile }: { profile: SupplierProfile }) {
  const [query, setQuery] = useState("");
  const faqs = supplierFaqs(profile);
  const visible = faqs.filter((f) =>
    supplierSearchText(`${f.question} ${f.answer}`).includes(
      supplierSearchText(query),
    ),
  );
  return (
    <section id="preguntas" data-supplier-section className={supplierSection}>
      <h2 className={`${supplierHeading} break-words`}>
        Preguntas sobre {profile.name}
      </h2>
      <label
        htmlFor="supplier-faq-search"
        className="v3-label mt-6"
      >
        Busca una respuesta en esta ficha
      </label>
      <input
        id="supplier-faq-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={supplierInput}
        placeholder="RUT, ubicación, contacto…"
      />
      {query && (
        <p role="status" className="mt-2 text-sm text-v3-soft">
          {visible.length} {visible.length === 1 ? "respuesta" : "respuestas"}
        </p>
      )}
      <div className={visible.length ? "v3-disclosures mt-6" : undefined}>
        {visible.map((faq) => (
          <V3Disclosure key={faq.question} summary={faq.question}>
            <p>{faq.answer}</p>
          </V3Disclosure>
        ))}
      </div>
      {!visible.length && (
        <V3Card variant="dashed" className="mt-4">
          <p>No encontramos esa respuesta aquí.</p>
          <button
            type="button"
            className={`${supplierButton} mt-3`}
            onClick={() => setQuery("")}
          >
            Ver todas las preguntas
          </button>
          <a className={`${supplierLink} ml-3`} href="#contacto-proveedor">
            Consultar contacto
          </a>
        </V3Card>
      )}
    </section>
  );
}

export function SupplierSources({ profile }: { profile: SupplierProfile }) {
  const [filter, setFilter] = useState("all");
  const labels: Record<string, string> = {
    identity: "Identificación",
    activity: "Actividad empresarial",
    channel: "Contacto",
  };
  const visible = profile.sources.filter(
    (s) => filter === "all" || s.supports === filter,
  );
  return (
    <section id="fuentes" data-supplier-section className={supplierSection}>
      <h2 className={supplierHeading}>Fuentes y fechas, a la vista</h2>
      <p className="v3-body mt-3">
        Fuentes consultadas el{" "}
        <time dateTime={profile.reviewedAt}>
          {supplierDate(profile.reviewedAt)}
        </time>
        . Cada antecedente conserva su período; esta fecha no convierte datos
        históricos en actuales.
      </p>
      <div
        role="group"
        aria-label="Filtrar fuentes"
        className="v3-seg mt-6"
      >
        {[
          "all",
          ...Object.keys(labels).filter((key) =>
            profile.sources.some((s) => s.supports === key),
          ),
        ].map((key) => (
          <button
            key={key}
            type="button"
            className="v3-seg__item"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {key === "all" ? "Todas las fuentes" : labels[key]}
          </button>
        ))}
      </div>
      <p role="status" className="v3-hint">
        {visible.length} {visible.length === 1 ? "fuente" : "fuentes"}
      </p>
      <ul className="mt-2 divide-y divide-v3-line">
        {visible.map((source) => {
          const details = sourceCaption(source.url);
          return (
            <li
              key={`${source.url}-${source.supports}`}
              id={`fuente-${profile.sources.indexOf(source)}`}
              className="scroll-mt-4 py-5"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-v3-muted">
                <span>{details.host}</span>
                <V3Badge tone="neutral">{details.format}</V3Badge>
                <span>{labels[source.supports]}</span>
              </div>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${supplierLink} mt-1 max-w-full !text-base leading-6`}
              >
                {source.label.replace(/[–—]/g, "-")}
                <ArrowUpRight
                  size={15}
                  className="shrink-0"
                  aria-hidden="true"
                />
                <span className="sr-only"> (abre otra pestaña)</span>
              </a>
              <p className="text-sm leading-6 text-v3-muted">
                {details.format === "Archivo ZIP"
                  ? "Descarga de datos oficiales. Puede requerir descomprimir el archivo y buscar por RUT."
                  : "Abre el documento original para comprobar el antecedente."}
              </p>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <V3Card variant="dashed" className="md:!p-6">
          <h3 className="font-semibold">Alcance de la ficha</h3>
          <p className="mt-2 text-sm leading-6 text-v3-soft">
            Información de consulta. No acredita vigencia tributaria, solvencia,
            cuentas bancarias ni una relación comercial con Ruka.
          </p>
        </V3Card>
        <V3Card className="md:!p-6">
          <h3 className="font-semibold">¿Hay un dato incorrecto?</h3>
          <p className="mt-2 text-sm leading-6 text-v3-soft">
            Indícanos la corrección y su fuente pública. No envíes facturas ni
            datos bancarios.
          </p>
          <a
            className={supplierLink}
            href={`mailto:privacidad@ruka.ai?subject=${encodeURIComponent(`Corrección de ficha: ${profile.name}`)}&body=${encodeURIComponent(`Ficha: https://www.ruka.ai/proveedores/${profile.slug}\nRUT: ${profile.rut}\n\nDato a corregir:\nFuente pública que lo respalda:\n\nNo adjuntar facturas ni datos bancarios.`)}`}
          >
            Solicitar una corrección
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </V3Card>
      </div>
    </section>
  );
}
