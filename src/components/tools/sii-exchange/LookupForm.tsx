import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, ChevronDown, CircleAlert, Clipboard, Download, History, Mail, Search, Share2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTurnstile } from "./useTurnstile";
import { Input } from "@/components/ui/input";
import { formatRut, validRut } from "../../../../services/sii-exchange/rut.mjs";

type Record = { rut: string; name: string | null; email: string | null; dteActive: boolean | null; checkedAt: string };
const errors = {
  invalid_rut: "Revisa el RUT y su dígito verificador.",
  rate_limit: "Alcanzaste el límite de consultas. Vuelve a intentar en un minuto.",
  turnstile_failed: "No pudimos verificar la consulta. Completa la verificación y vuelve a intentar.",
  turnstile_unavailable: "La verificación de seguridad no respondió. Intenta nuevamente en unos minutos.",
  biller_invalid_response: "El servicio devolvió un resultado que no pudimos verificar.",
  biller_unavailable: "No pudimos conectar con el servicio de consulta. Intenta nuevamente en unos minutos.",
  biller_company_unavailable: "La empresa que realiza la consulta todavía no está habilitada.",
  biller_cache_invalid: "No pudimos verificar el resultado guardado. Intenta nuevamente más tarde.",
  sii_certificate_unavailable: "El certificado para consultar al SII no está disponible.",
  sii_authentication_failed: "No pudimos iniciar una sesión con el SII.",
  sii_directory_access_failed: "El SII no habilitó el acceso al directorio en esta sesión.",
  sii_directory_lookup_failed: "El SII no devolvió un registro verificable para ese RUT.",
  sii_legal_name_failed: "No pudimos confirmar la razón social del RUT en el SII.",
  sii_session_close_failed: "El SII no confirmó el cierre de la consulta. Intenta nuevamente más tarde.",
  unavailable: "El directorio no respondió. Intenta nuevamente en unos minutos.",
};
const providers = [
  ["bsale.cl", "Bsale"], ["haulmer.com", "Haulmer"], ["libredte.cl", "LibreDTE"],
  ["facto.cl", "Facto"], ["defontana.com", "Defontana"], ["rukafactura.cl", "RukaFactura"],
];
const historyKey = "ruka.sii-exchange.recent";

export function LookupForm() {
  const challenge = useTurnstile();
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
    if (challenge.enabled && !challenge.token) {
      setError(errors.turnstile_failed);
      if (challenge.failed) challenge.reset();
      return;
    }
    const turnstileToken = challenge.token;
    if (challenge.enabled) challenge.reset();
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
        body: JSON.stringify({ rut: canonical, turnstileToken }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        const code = data.error as keyof typeof errors;
        const message = Object.prototype.hasOwnProperty.call(errors, code) ? errors[code] : errors.unavailable;
        const reference = typeof data.requestId === "string" && /^[a-z0-9-]{1,80}$/i.test(data.requestId) ? data.requestId : "";
        setError(reference ? `${message} Referencia: ${reference}.` : message);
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
  const summary = result && `${result.name ?? "Razón social no informada por el SII"}\nRUT: ${result.rut}\nCorreo de intercambio: ${result.email ?? "Sin correo registrado"}\nDTE: ${result.dteActive ? "Habilitado" : "Sin habilitación informada"}\nVerificación del directorio SII: ${checked} (Chile)`;

  function download() {
    const url = URL.createObjectURL(new Blob([summary ?? ""], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `consulta-dte-${result?.rut}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="min-w-0 p-5 sm:p-8">
      <form onSubmit={submit} noValidate>
        <label htmlFor="sii-rut" className="block text-sm font-bold">RUT del contribuyente</label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-[17px] z-10 text-[var(--app-secondary)]" />
            <Input
              id="sii-rut" ref={field} value={rut} onChange={({ target }) => change(target.value, target.selectionStart === target.value.length)}
              onBlur={() => setRut((value) => formatRut(value) || value)}
              maxLength={64} inputMode="numeric" autoComplete="off" autoCapitalize="characters" spellCheck={false}
              aria-invalid={invalid} aria-describedby="sii-rut-hint" placeholder="77.525.124-7"
              className="h-[52px] rounded-[var(--v3-r-md)] border-[var(--app-border-control)] bg-[var(--app-surface)] pl-11 pr-14 font-medium tabular-nums caret-[var(--app-primary-dark)] placeholder:text-[var(--app-faint)] focus-visible:ring-[var(--v3-brand)] aria-[invalid=true]:border-[var(--app-danger-fg)] [@media(pointer:coarse)]:pr-24 text-base"
            />
            {rut && !/k$/i.test(rut) && <button type="button" aria-label="Añadir K al RUT"
              className="absolute right-12 top-1 hidden h-11 w-11 items-center justify-center rounded-md font-semibold hover:bg-[var(--app-alt)] focus-visible:ring-2 focus-visible:ring-[var(--v3-brand)] [@media(pointer:coarse)]:inline-flex"
              onClick={() => { change(`${rut}K`); field.current?.focus(); }}>K</button>}
            {rut && <button type="button" aria-label="Limpiar RUT" className="absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-md hover:bg-[var(--app-alt)] focus-visible:ring-2 focus-visible:ring-[var(--v3-brand)]"
              onClick={() => { change(""); field.current?.focus(); }}><X size={18} aria-hidden /></button>}
          </div>
          <Button type="submit" className="h-[52px] gap-2 rounded-lg bg-[var(--app-primary-dark)] px-6 font-bold hover:bg-[var(--v3-brand-hover)] focus-visible:ring-[var(--v3-brand)] motion-safe:transition-[background-color,transform] motion-safe:duration-150 motion-safe:active:scale-[0.98]" disabled={busy}>
            {busy ? "Consultando…" : error ? "Reintentar" : "Consultar"} <ArrowRight size={17} aria-hidden />
          </Button>
        </div>
        <p id="sii-rut-hint" className={`mt-2 min-h-10 text-sm leading-5 ${invalid ? "font-medium text-[var(--app-danger-fg)]" : "text-[var(--app-secondary)]"}`} aria-live="polite">
          {invalid && <CircleAlert size={15} className="mr-1.5 inline align-text-bottom" aria-hidden />}
          {invalid ? errors.invalid_rut : "Incluye el dígito verificador. Puedes pegar el RUT completo."}
        </p>
        {challenge.enabled && <div ref={challenge.container} className="max-w-full" />}
      </form>

      {busy && <div role="status" className="mt-4 rounded-[var(--app-r-xl)] border border-[var(--app-border)] bg-[var(--app-bg)] p-4">
        <p className="text-sm font-medium">Consultando el directorio SII…</p>
        <span aria-hidden className="mt-3 block h-2 w-2/3 rounded bg-[var(--app-border)] motion-safe:animate-pulse" />
      </div>}
      {error && <div role="status" className="mt-4 flex items-start gap-3 rounded-[var(--app-r-xl)] bg-[var(--app-danger-bg)] p-4 text-sm leading-6 text-[var(--app-text)]">
        <CircleAlert size={18} aria-hidden className="mt-0.5 shrink-0 text-[var(--app-danger-fg)]" /><p>{error}</p>
      </div>}
      {!busy && !error && !result && <div className="mt-4 flex min-h-16 items-center gap-3 border-t border-[var(--app-border)] pt-4">
        <Mail size={18} aria-hidden className="shrink-0 text-[var(--app-primary-dark)]" />
        <p className="text-sm leading-5 text-[var(--app-secondary)]">La consulta muestra la razón social, el correo y el estado DTE.</p>
      </div>}

      {result && <section aria-label="Resultado de la consulta" className="mt-4 border-t border-[var(--app-border)] pt-5 motion-safe:animate-in motion-safe:fade-in-75 motion-safe:duration-150">
        <div role="status" className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-sm font-semibold tabular-nums text-[var(--app-secondary)]">{result.rut}</span>
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${result.dteActive ? "bg-[var(--app-ok-bg)] text-[var(--app-ok-fg)]" : "bg-[var(--app-alt)] text-[var(--app-secondary)]"}`}>
              {result.dteActive && <Check size={13} aria-hidden />}
              {result.dteActive ? "DTE habilitado" : "Sin habilitación DTE informada"}
            </span>
          </div>
          <h2 className="mt-2 break-words text-xl font-bold tracking-tight sm:text-2xl">{result.name ?? "Razón social no informada por el SII"}</h2>
          {result.email ? <div className="mt-4 rounded-[var(--app-r-xl)] bg-[var(--app-primary-subtle-bg)] p-4">
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold">Correo de intercambio {provider && <span className="rounded-full bg-[var(--app-surface)] px-2 py-1 text-xs font-semibold text-[var(--app-secondary)]">Dominio de {provider}</span>}</p>
            <a className="mt-2 inline-block max-w-full break-all rounded font-semibold text-[var(--app-primary-dark)] underline underline-offset-4 focus-visible:outline focus-visible:outline-[var(--v3-brand)]" href={`mailto:${encodeURIComponent(result.email).replace("%40", "@")}`}>{result.email}</a>
          </div> : <div className="mt-4 flex items-start gap-3 rounded-[var(--app-r-xl)] bg-[var(--app-warn-bg)] p-4 text-sm leading-6">
            <CircleAlert size={18} aria-hidden className="mt-0.5 shrink-0" /><div><p className="font-bold">Sin correo registrado</p><p>El directorio no informó un correo de intercambio. Confirma el canal con el receptor antes de enviar el XML.</p></div>
          </div>}
          <p className="mt-3 text-xs leading-5 text-[var(--app-secondary)]">Verificado en el directorio SII el <time className="tabular-nums" dateTime={result.checkedAt}>{checked}</time> (Chile).</p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          {result.email && <>
            <Button type="button" className="min-h-11 gap-2 rounded-lg bg-[var(--app-primary-dark)] font-bold hover:bg-[var(--v3-brand-hover)]" onClick={() => copy(result.email!, "¡Correo copiado!")}><Clipboard size={16} aria-hidden /> Copiar correo</Button>
            <Button type="button" variant="outline" className="min-h-11 gap-2 rounded-lg border-[var(--app-border)] hover:bg-[var(--app-bg)]" onClick={() => copy(`Hola, por favor envía el XML del DTE para ${result.name ? `${result.name} (RUT ${result.rut})` : `el RUT ${result.rut}`} a ${result.email}. Gracias.`, "Mensaje copiado.")}><Mail size={16} aria-hidden /> Copiar mensaje</Button>
          </>}
          <Button type="button" variant="outline" className="min-h-11 gap-2 rounded-lg border-[var(--app-border)] hover:bg-[var(--app-bg)]" onClick={() => copy(`${window.location.origin}${window.location.pathname}?rut=${encodeURIComponent(result.rut)}`, "Enlace copiado.")}><Share2 size={16} aria-hidden /> Compartir RUT</Button>
          <Button type="button" variant="outline" className="min-h-11 gap-2 rounded-lg border-[var(--app-border)] hover:bg-[var(--app-bg)]" onClick={download}><Download size={16} aria-hidden /> Descargar ficha</Button>
        </div>
        <p role="status" className="mt-2 min-h-5 text-sm font-medium leading-5 text-[var(--app-secondary)]">{feedback}</p>
      </section>}

      {recent.length > 0 && <details className="group mt-4 border-t border-[var(--app-border)] pt-1">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded text-sm font-semibold text-[var(--app-primary-dark)] focus-visible:outline focus-visible:outline-[var(--v3-brand)] [&::-webkit-details-marker]:hidden">
          <History size={16} aria-hidden /> RUT consultados <ChevronDown size={16} aria-hidden className="ml-auto motion-safe:transition-transform motion-safe:duration-150 group-open:rotate-180" />
        </summary>
        <div className="flex flex-wrap gap-2 pb-1">
          {recent.map((value) => <Button type="button" key={value} variant="outline" className="min-h-11 rounded-full border-[var(--app-border)] bg-[var(--app-bg)] tabular-nums hover:bg-[var(--app-alt)]" onClick={() => { change(value); field.current?.focus(); }}>{value}</Button>)}
          <Button type="button" variant="ghost" className="min-h-11 rounded-lg text-[var(--app-secondary)]" onClick={() => {
            setRecent([]);
            field.current?.focus();
            try { localStorage.removeItem(historyKey); } catch { /* History is optional. */ }
          }}>Borrar historial</Button>
        </div>
      </details>}
    </div>
  );
}
