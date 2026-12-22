import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";
import { V3Callout, V3Card } from "@/components/v3/ds/V3Surface";
import { SupplierShell } from "./SupplierShell";
import { supplierButton } from "./SupplierActions";
import NotFound from "@/pages/NotFound";
import { supplierPagination, supplierRegionLabel } from "@/utils/supplierPresentation";
import type { SupplierIndexEntry } from "@/types/supplier";
import manifest from "@/content/supplierManifest.json";

export const suppliersPath = "/proveedores";
export const suppliersTitle = "Proveedores en Chile: busca por nombre o RUT | Ruka";
export const suppliersDescription = "Encuentra proveedores por nombre, RUT, rubro o ubicación. Consulta razón social, actividades económicas y antecedentes empresariales con fuentes públicas.";
/** The header row and every company share one grid. */
const columns = "lg:grid-cols-[minmax(0,1fr)_140px_240px_96px] lg:gap-x-6";

function embeddedPage(page: number): SupplierIndexEntry[] | undefined {
  if (typeof document === "undefined") return;
  try { const data = JSON.parse(document.getElementById("supplier-index-data")?.textContent ?? "null"); return data?.page === page ? data.entries : undefined; } catch { return; }
}

export function SuppliersIndex({ page: suppliedPage, entries }: { page?: number; entries?: SupplierIndexEntry[] }) {
  const params = useParams();
  const [search, setSearch] = useSearchParams();
  const page = suppliedPage ?? (params.page ? Number(params.page) : 1);
  const pageSize = manifest.pageSize;
  const totalPages = Math.ceil(manifest.total / pageSize);
  const validPage = Number.isSafeInteger(page) && page >= 1 && page <= totalPages && (!params.page || String(page) === params.page);
  const [pageData, setPageData] = useState<{ page: number; rows?: SupplierIndexEntry[] }>(() => ({ page, rows: entries ?? embeddedPage(page) ?? (page === 1 ? manifest.initial : undefined) }));
  const [pageError, setPageError] = useState<number>();
  const [result, setResult] = useState<{
    key: string;
    data?: { entries: SupplierIndexEntry[]; total: number; page: number };
  }>();
  const [attempt, setAttempt] = useState(0);
  const query = search.get("q") ?? "";
  const category = search.get("rubro") ?? "Todas";
  const region = search.get("region") ?? "Todas";
  const filtered = !!query || category !== "Todas" || region !== "Todas";
  const currentRows = entries ?? (pageData.page === page ? pageData.rows : undefined);
  const requested = Number(search.get("p") ?? 1);
  const requestedPage = Number.isSafeInteger(requested) && requested >= 1 && requested <= 100_000 ? requested : 1;
  const criteria = new URLSearchParams({
    q: query,
    category: category === "Todas" ? "" : category,
    region: region === "Todas" ? "" : region,
    page: String(requestedPage),
    limit: String(pageSize),
  }).toString();
  useEffect(() => {
    if (filtered || !validPage || currentRows) return;
    const controller = new AbortController();
    setPageError(undefined);
    fetch(`/supplier-data/page-${page}.json`, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("Directory unavailable");
      const rows = await response.json();
      if (!controller.signal.aborted) setPageData({ page, rows });
    }).catch(() => { if (!controller.signal.aborted) setPageError(page); });
    return () => controller.abort();
  }, [page, validPage, currentRows, attempt, filtered]);

  useEffect(() => {
    if (!filtered || !validPage) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/suppliers/search?${criteria}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        const data = await response.json();
        if (!Array.isArray(data.entries) || data.entries.length > pageSize ||
            !Number.isSafeInteger(data.total) || data.total < data.entries.length ||
            !Number.isSafeInteger(data.page) || data.page < 1) throw new Error("Invalid results");
        if (!controller.signal.aborted) setResult({ key: criteria, data });
      } catch {
        if (!controller.signal.aborted) setResult({ key: criteria });
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [criteria, filtered, validPage, pageSize, attempt]);

  if (!validPage) return <NotFound />;
  const selection = result?.key === criteria ? result : undefined;
  const error = filtered ? !!selection && !selection.data : pageError === page;
  const loading = !error && (filtered ? !selection : !currentRows);
  const visible = filtered ? selection?.data?.entries ?? [] : currentRows ?? [];
  const count = filtered ? selection?.data?.total ?? 0 : manifest.total;
  const resultPages = filtered ? Math.ceil(count / pageSize) : totalPages;
  const selectedPage = filtered ? selection?.data?.page ?? 1 : page;
  const path = page === 1 ? suppliersPath : `${suppliersPath}/pagina/${page}`;
  const title = page === 1 ? suppliersTitle : `Proveedores en Chile — página ${page} de ${totalPages} | Ruka`;
  const changeFilter = (key: string, value: string) => { const next = new URLSearchParams(search); if (value && value !== "Todas") next.set(key, value); else next.delete(key); next.delete("p"); setSearch(next, { replace: true }); };
  const pageHref = (target: number) => {
    if (!filtered) return target === 1 ? suppliersPath : `${suppliersPath}/pagina/${target}`;
    const next = new URLSearchParams(search); next.set("p", String(target)); return `${path}?${next}`;
  };
  return <SupplierShell directory path={path} title={title} description={page === 1 ? suppliersDescription : `Página ${page} del directorio de proveedores de Ruka. Consulta empresas, RUT, rubros y antecedentes públicos.`} name={page === 1 ? "Directorio de proveedores" : `Proveedores · página ${page}`}>
    <Helmet><script id="supplier-index-data" type="application/json">{JSON.stringify({ page, entries: currentRows ?? [] }).replace(/</g, "\\u003c")}</script>{filtered && <meta name="robots" content="noindex, follow" />}{filtered && <meta name="googlebot" content="noindex, follow" />}</Helmet>
    <V3PageHead
      size="compact"
      className="lg:!mb-10"
      eyebrow="Directorio de proveedores · Chile"
      title={<>Encuentra la empresa.<br />Ten claro con quién compras.</>}
      lead="Razón social, RUT y actividades, en un solo lugar. Revisa los antecedentes de tu proveedor antes de registrar una compra."
    >
      <p className="v3-hint !mt-4 max-w-[60ch]">Información empresarial de fuentes públicas, con fecha y origen en cada ficha. Sin registro para consultar.</p>
    </V3PageHead>
    <form role="search" aria-label="Buscar proveedores" onSubmit={event => event.preventDefault()} className="v3-card v3-card--panel">
      <label htmlFor="supplier-search" className="v3-label !text-base">¿Qué proveedor buscas?</label>
      <div className="relative">
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-v3-muted" />
        <input id="supplier-search" type="search" value={query} maxLength={120} onChange={event => changeFilter("q", event.target.value)} placeholder="Nombre, razón social o RUT" className={`v3-input !min-h-[60px] !pl-12 ${query ? "!pr-14" : ""} [&::-webkit-search-cancel-button]:hidden`} />
        {query && <button type="button" onClick={() => changeFilter("q", "")} aria-label="Limpiar búsqueda" className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-v3-sm text-v3-soft hover:bg-v3-wash hover:text-v3-fg"><X size={19} aria-hidden="true" /></button>}
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="supplier-category" className="v3-label">Rubro</label>
          <select id="supplier-category" value={category} onChange={event => changeFilter("rubro", event.target.value)} className="v3-input"><option>Todas</option>{manifest.categories.map(item => <option key={item}>{item}</option>)}</select>
        </div>
        <div>
          <label htmlFor="supplier-region" className="v3-label">Región del registro empresarial</label>
          <select id="supplier-region" value={region} onChange={event => changeFilter("region", event.target.value)} className="v3-input"><option>Todas</option>{manifest.regions.map(item => <option key={item} value={item}>{supplierRegionLabel(item)}</option>)}</select>
        </div>
      </div>
    </form>
    <div className="mt-8 flex min-h-11 flex-wrap items-center justify-between gap-3">
      <p role="status" className="text-sm font-semibold tabular-nums text-v3-soft">{error ? "" : loading ? "Buscando en el directorio…" : `${count.toLocaleString("es-CL")} ${count === 1 ? "empresa" : "empresas"}${filtered ? " en esta búsqueda" : " en el directorio"}`}</p>
      {filtered && <button type="button" onClick={() => setSearch({})} className="v3-text-link text-sm"><X size={15} aria-hidden="true" />Limpiar filtros</button>}
    </div>
    {error && <V3Callout role="alert" tone="danger" className="mt-4"><p>No pudimos cargar los resultados. Reintenta en unos segundos.</p><button type="button" onClick={() => { setResult(undefined); setPageError(undefined); setAttempt(value => value + 1); }} className={`${supplierButton} mt-4`}>Reintentar</button></V3Callout>}
    <div aria-busy={loading} className="mt-3">
      {loading && !error && <div aria-hidden="true" className="divide-y divide-v3-line overflow-clip rounded-v3-lg border border-v3-line">{[1, 2, 3, 4].map(item => <div key={item} className="grid gap-3 px-5 py-7"><div className="h-5 w-2/3 rounded-v3-sm bg-v3-wash" /><div className="h-4 w-1/3 rounded-v3-sm bg-v3-wash" /></div>)}</div>}
      {!loading && visible.length > 0 && <div className="overflow-clip rounded-v3-lg border border-v3-line">
        <div aria-hidden="true" className={`hidden border-b border-v3-line bg-v3-raise px-6 py-3.5 text-[0.8125rem] font-semibold text-v3-muted lg:grid ${columns}`}><span>Empresa</span><span>RUT</span><span>Rubro / ubicación</span><span>Información</span></div>
        {visible.map(row => <Link key={row.slug} to={`${suppliersPath}/${row.slug}`} className={`group grid min-w-0 gap-y-2 border-b border-v3-line px-5 py-5 transition-colors last:border-b-0 hover:bg-v3-wash focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-v3-accent motion-reduce:transition-none lg:items-center lg:px-6 ${columns}`}>
          <div className="min-w-0">
            <h2 className="break-words text-lg font-semibold leading-snug tracking-[-0.01em] text-v3-fg transition-colors group-hover:text-v3-accent motion-reduce:transition-none">{row.name}</h2>
            {row.name.toLocaleLowerCase("es") !== row.legalName.toLocaleLowerCase("es") && <p className="mt-1 text-sm leading-6 text-v3-muted">{row.legalName}</p>}
          </div>
          <p className="text-sm font-medium tabular-nums text-v3-fg"><span className="font-normal text-v3-muted lg:sr-only">RUT </span>{row.rut}</p>
          <div className="flex flex-wrap gap-x-3 text-sm leading-6 text-v3-muted lg:block"><p className="text-v3-soft">{row.category}</p>{row.commune && <p>{row.commune}</p>}</div>
          <span className="flex items-center gap-2 text-sm font-semibold text-v3-accent">Ver ficha<ArrowUpRight size={16} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" /></span>
        </Link>)}
      </div>}
      {!loading && !error && visible.length === 0 && <V3Card as="section" variant="dashed"><h2 className="v3-h3">No encontramos esa empresa.</h2><p className="v3-body mt-3">Prueba con el RUT de la factura o con parte de la razón social. También puedes quitar los filtros de rubro y región.</p></V3Card>}
    </div>
    {!loading && !error && resultPages > 1 && <nav aria-label="Páginas de proveedores" className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm tabular-nums text-v3-muted">{((selectedPage - 1) * pageSize + 1).toLocaleString("es-CL")}–{Math.min(selectedPage * pageSize, count).toLocaleString("es-CL")} de {count.toLocaleString("es-CL")}</p>
      <div className="v3-seg items-center">
        {selectedPage > 1 && <Link to={pageHref(selectedPage - 1)} aria-label="Página anterior" className="v3-seg__item w-11 !px-0"><ArrowLeft size={18} aria-hidden="true" /></Link>}
        {supplierPagination(selectedPage, resultPages).map((item, index) => item === "gap" ? <span key={`gap-${index}`} className="px-1 text-v3-muted">…</span> : <Link key={item} to={pageHref(item)} aria-label={`Página ${item}`} aria-current={item === selectedPage ? "page" : undefined} className={`v3-seg__item min-w-11 !px-2 tabular-nums ${item === 1 || item === selectedPage || item === resultPages ? "" : "max-sm:!hidden"}`}>{item}</Link>)}
        {selectedPage < resultPages && <Link to={pageHref(selectedPage + 1)} aria-label="Página siguiente" className="v3-seg__item w-11 !px-0"><ArrowRight size={18} aria-hidden="true" /></Link>}
      </div>
    </nav>}
    {!loading && !error && !filtered && totalPages > 10 && <nav aria-label="Ir a otra parte del directorio" className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
      <span className="text-v3-muted">Ir a la página</span>
      {Array.from({ length: Math.floor((totalPages - 1) / 5) }, (_, index) => (index + 1) * 5).map(target => <Link key={target} to={pageHref(target)} aria-label={`Ir a la página ${target}`} aria-current={target === page ? "page" : undefined} className="v3-text-link tabular-nums">{target}</Link>)}
    </nav>}
    <aside className="v3-block grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16"><h2 className="v3-h3">El RUT importa más que el nombre.</h2><p className="v3-body">Una marca puede operar con distintas razones sociales. Compara el RUT de la ficha con el de tu documento. La ubicación corresponde al registro empresarial, no a la cobertura de despacho. Las empresas listadas no se presentan como clientes ni partners de Ruka.</p></aside>
  </SupplierShell>;
}
