import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Clipboard, Download, Mail, Share2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRut, validRut } from "../../../../services/sii-exchange/rut.mjs";

type Record = { rut: string; name: string; email: string | null; dteActive: boolean; checkedAt: string };
const errors = {
  invalid_rut: "Revisa el RUT y su dígito verificador.",
  rate_limit: "Alcanzaste el límite de consultas. Vuelve a intentar en un minuto.",
  unavailable: "El directorio no respondió. Intenta nuevamente en unos minutos.",
};
const providers = [
  ["bsale.cl", "Bsale"], ["haulmer.com", "Haulmer"], ["libredte.cl", "LibreDTE"],
  ["facto.cl", "Facto"], ["defontana.com", "Defontana"], ["rukafactura.cl", "RukaFactura"],
];
const historyKey = "ruka.sii-exchange.recent";

export function LookupForm() {
  const [rut, setRut] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Record>();
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const field = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController>();

  useEffect(() => {
    setRut(validRut(window.history.state?.siiExchangeRut ?? new URLSearchParams(window.location.search).get("rut")) ?? "");
    try {
      const history: unknown = JSON.parse(localStorage.getItem(historyKey) ?? "[]");
      if (Array.isArray(history)) setRecent(history.filter((value) => validRut(value) === value).slice(0, 4));
    } catch { /* History is optional in restricted browsers. */ }
    return () => request.current?.abort();
  }, []);

  function change(value: string, format = true) {
    request.current?.abort();
    setRut((format && formatRut(value)) || value);
    setBusy(false);
    setResult(undefined);
    setError("");
    setFeedback("");
    setAttempted(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    const canonical = validRut(rut);
    if (!canonical) {
      field.current?.focus();
      return;
    }
    if (busy) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setResult(undefined);
    setError("");
    setFeedback("");
    try {
      const response = await fetch("/api/tools/sii-exchange-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rut: canonical }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        setError(response.status === 429 ? errors.rate_limit : response.status === 400 ? errors.invalid_rut : errors.unavailable);
        return;
      }
      setResult(data);
      const next = [canonical, ...recent.filter((value) => value !== canonical)].slice(0, 4);
      setRecent(next);
      try { localStorage.setItem(historyKey, JSON.stringify(next)); } catch { /* Lookup still works. */ }
    } catch {
      if (!controller.signal.aborted) setError(errors.unavailable);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(label);
    } catch {
      setFeedback("No pudimos copiar. Selecciona el texto y cópialo manualmente.");
    }
  }

  const invalid = (attempted || rut.replace(/[.\s-]/g, "").length >= 9) && !validRut(rut);
  const domain = result?.email?.split("@").at(-1)?.toLowerCase();
  const provider = providers.find(([suffix]) => domain === suffix || domain?.endsWith(`.${suffix}`))?.[1];
  const checked = result && new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium", timeStyle: "short", timeZone: "America/Santiago",
  }).format(new Date(result.checkedAt));
  const summary = result && `${result.name}\nRUT: ${result.rut}\nCorreo de intercambio: ${result.email ?? "Sin correo registrado"}\nDTE: ${result.dteActive ? "Habilitado" : "Sin habilitación informada"}\nVerificación del directorio SII: ${checked} (Chile)`;

  function download() {
    const url = URL.createObjectURL(new Blob([summary ?? ""], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `consulta-dte-${result?.rut}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-5 text-card-foreground sm:p-8">
      <form onSubmit={submit} noValidate>
        <label htmlFor="sii-rut" className="block text-sm font-semibold">RUT del contribuyente</label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <input
              id="sii-rut" ref={field} value={rut} onChange={({ target }) => change(target.value, target.selectionStart === target.value.length)}
              onBlur={() => setRut((value) => formatRut(value) || value)}
              maxLength={64} inputMode="numeric" autoComplete="off" autoCapitalize="characters" spellCheck={false}
              aria-invalid={invalid} aria-describedby="sii-rut-hint" placeholder="77.525.124-7"
              className="h-12 w-full rounded-md border border-input bg-background pl-4 pr-12 text-base [@media(pointer:coarse)]:pr-[5.75rem] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:border-destructive"
            />
            {rut && !/k$/i.test(rut) && <button type="button" aria-label="Añadir K al RUT"
              className="absolute right-12 top-1 hidden h-10 w-10 items-center justify-center rounded-md font-semibold hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [@media(pointer:coarse)]:inline-flex"
              onClick={() => { change(`${rut}K`); field.current?.focus(); }}>K</button>}
            {rut && <button type="button" aria-label="Limpiar RUT" className="absolute right-1 top-1 grid h-10 w-10 place-items-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => { change(""); field.current?.focus(); }}><X size={18} aria-hidden /></button>}
          </div>
          <Button type="submit" className="h-12 gap-2 bg-[#424ec0] hover:bg-[#3542a5] motion-safe:active:scale-[0.98]" disabled={busy}>Consultar <ArrowRight size={16} aria-hidden /></Button>
        </div>
        <p id="sii-rut-hint" className="mt-2 min-h-10 text-sm text-muted-foreground" aria-live="polite">
          {invalid ? errors.invalid_rut : "Incluye el dígito verificador. También puedes pegar el RUT completo."}
        </p>
        {recent.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Recientes</span>
          {recent.map((value) => <Button type="button" key={value} size="sm" variant="outline" onClick={() => { change(value); field.current?.focus(); }}>{value}</Button>)}
          <Button type="button" size="sm" variant="ghost" onClick={() => {
            setRecent([]);
            try { localStorage.removeItem(historyKey); } catch { /* History is optional. */ }
          }}>Borrar historial</Button>
        </div>}
      </form>
      <div role="status" className="mt-6 min-h-16 border-t border-border pt-4 text-sm">
        {busy && <div className="motion-safe:animate-pulse">Consultando el directorio SII…<span aria-hidden className="mt-3 block h-2 w-2/3 rounded bg-muted" /></div>}
        {error && <p>{error}</p>}
        {!busy && !error && !result && <p className="text-muted-foreground">Aquí verás la razón social y el correo registrado para recibir XML de facturas.</p>}
        {result && <div className="space-y-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
          <div>
            <span className="text-xs font-medium text-muted-foreground">{result.rut} · {result.dteActive ? "DTE habilitado" : "Sin habilitación DTE informada"}</span>
            <h2 className="mt-1 break-words text-xl font-semibold">{result.name}</h2>
          </div>
          {result.email ? <div>
            <p className="font-medium">Correo de intercambio {provider && <span className="ml-1 rounded bg-muted px-2 py-1 text-xs">Dominio de {provider}</span>}</p>
            <a className="mt-2 inline-block max-w-full break-all underline underline-offset-4" href={`mailto:${encodeURIComponent(result.email).replace("%40", "@")}`}>{result.email}</a>
          </div> : <p>El directorio no informó un correo de intercambio. Confirma el canal de entrega con el receptor antes de reenviar el XML.</p>}
          <p className="text-xs text-muted-foreground">Verificado en el directorio SII el <time dateTime={result.checkedAt}>{checked}</time> (Chile).</p>
        </div>}
      </div>
      {result && <div className="mt-3 flex flex-wrap gap-2">
        {result.email && <>
          <Button type="button" size="sm" className="gap-2 bg-[#424ec0] hover:bg-[#3542a5]" onClick={() => copy(result.email!, "¡Correo copiado!")}><Clipboard size={15} aria-hidden /> Copiar correo</Button>
          <Button type="button" size="sm" variant="outline" className="gap-2" onClick={() => copy(`Hola, por favor envía el XML del DTE para ${result.name} (RUT ${result.rut}) a ${result.email}. Gracias.`, "Mensaje copiado.")}><Mail size={15} aria-hidden /> Copiar mensaje</Button>
        </>}
        <Button type="button" size="sm" variant="outline" className="gap-2" onClick={() => copy(`${window.location.origin}${window.location.pathname}?rut=${encodeURIComponent(result.rut)}`, "Enlace copiado.")}><Share2 size={15} aria-hidden /> Compartir RUT</Button>
        <Button type="button" size="sm" variant="outline" className="gap-2" onClick={download}><Download size={15} aria-hidden /> Descargar ficha</Button>
      </div>}
      {result && <p role="status" className="mt-2 min-h-5 text-sm">{feedback}</p>}
    </div>
  );
}
