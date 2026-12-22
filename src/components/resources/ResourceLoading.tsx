/**
 * Holds the page while its lazy module loads. It ships in the main bundle, so it carries its few colors instead of
 * the design system's stylesheet (values of --v3-bg, --v3-line, --v3-fg-muted).
 */
export function ResourceLoading() {
  return <div className="min-h-screen bg-[#070a13] text-[#f2f4fb]">
    <nav aria-label="Navegación principal" className="mx-auto flex h-16 max-w-[1360px] items-center px-5 sm:px-12">
      <a href="/" className="inline-flex min-h-11 items-center text-lg font-semibold">Ruka.ai</a>
    </nav>
    <main aria-busy="true" className="mx-auto max-w-[1360px] px-5 pb-24 pt-12 sm:px-12">
      <p role="status" className="text-sm font-medium text-[#8f97ae]">Cargando recurso…</p>
      <div aria-hidden="true" className="mt-8 max-w-4xl space-y-5">
        <div className="h-9 w-4/5 rounded-lg bg-[#141a2c] sm:h-12" />
        <div className="h-4 w-full max-w-2xl rounded bg-[#141a2c]" />
        <div className="h-4 w-3/5 rounded bg-[#141a2c]" />
        <div className="pt-10"><div className="h-56 rounded-[20px] border border-[#1c2338] bg-[#0c1120]" /></div>
      </div>
    </main>
  </div>;
}
