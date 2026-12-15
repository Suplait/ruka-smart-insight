import Navbar from "@/components/Navbar";

export function LandingLoading() {
  return <div className="min-h-screen bg-[#fbfcff] text-[#171827]">
    <Navbar />
    <p role="status" className="sr-only">Cargando inicio…</p>
    <main aria-busy="true" className="mx-auto max-w-7xl px-5 pt-28 sm:px-8 md:pt-32">
      <div aria-hidden="true" className="mx-auto flex max-w-6xl flex-col items-center gap-3">
        <div className="h-9 w-64 max-w-full rounded-full bg-[#eef1ff]" />
        <div className="mt-4 h-8 w-4/5 rounded bg-[#e3e7f0] sm:h-12" />
        <div className="h-8 w-full rounded bg-[#e3e7f0] sm:h-12" />
        <div className="mt-3 h-6 w-3/4 rounded bg-[#eef1ff]" />
        <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:flex-row">
          <div className="h-12 rounded-full bg-[#e3e7f0] sm:w-44" />
          <div className="h-12 rounded-full bg-[#eef1ff] sm:w-40" />
        </div>
        <div className="mt-7 h-36 w-full rounded-2xl border border-[#e3e7f0] bg-white sm:mt-11 lg:h-[360px]" />
      </div>
    </main>
  </div>;
}
