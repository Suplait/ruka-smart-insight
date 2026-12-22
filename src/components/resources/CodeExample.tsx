import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CodeExample({ code, label }: { code: string; label: string }) {
  return <CodeExampleContent key={code} code={code} label={label} />;
}

function CodeExampleContent({ code, label }: { code: string; label: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try { await navigator.clipboard.writeText(code); setStatus("copied"); }
    catch { setStatus("failed"); }
  }
  return <div className="v3-code">
    <div className="v3-code__bar !flex-nowrap">
      <span className="min-w-0 py-2 [overflow-wrap:anywhere]">{label}</span>
      <button type="button" onClick={copy} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-v3-sm px-3 text-xs font-semibold text-v3-fg hover:bg-v3-wash">{status === "copied" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {status === "copied" ? "Copiado" : "Copiar código"}</button>
    </div>
    <pre tabIndex={0} aria-label={`Código: ${label}`} className="focus-visible:-outline-offset-2"><code>{code}</code></pre>
    <span role="status" className={status === "failed" ? "block px-5 pb-4 text-xs leading-6 text-v3-soft" : "sr-only"}>{status === "failed" ? "No pudimos copiar. Selecciona el código y cópialo manualmente." : status === "copied" ? "Código copiado al portapapeles." : ""}</span>
  </div>;
}
