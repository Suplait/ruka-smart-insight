import { useEffect, useState } from "react";
import { Check, Copy, LockKeyhole } from "lucide-react";

export const toolButton = "v3-btn v3-btn--ghost v3-btn--sm v3-btn--touch";
/** Section title under a tool: one step below the H1 of the page. */
export const toolHeading =
  "text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] font-semibold leading-[1.15] tracking-[-0.024em] text-v3-fg";

/** Give screen readers the finished result, not every intermediate keystroke. */
export function ResultAnnouncement({ text }: { text: string }) {
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnouncement(text), 700);
    return () => window.clearTimeout(timer);
  }, [text]);
  return (
    <p
      className="sr-only"
      role="status"
      aria-label="Actualización del resultado"
      aria-atomic="true"
    >
      {announcement}
    </p>
  );
}

/** Copy only on an explicit click. Never stores or sends calculation inputs. */
export function CopyResult({
  text,
  disabled = false,
}: {
  text: string;
  disabled?: boolean;
}) {
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  const done = copied === text && !!text;
  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
    } catch {
      setError(
        "Tu navegador no permitió copiar. Puedes seleccionar el resultado o descargar el CSV.",
      );
    }
  }
  return (
    <div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => void copy()}
        className={`${toolButton} w-full`}
      >
        {done ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
        {done ? "Resultado copiado" : "Copiar resumen"}
      </button>
      <p
        role="status"
        className={
          error ? "mt-2 text-[13px] leading-5 text-v3-danger" : "sr-only"
        }
      >
        {error || (done ? "Resumen copiado al portapapeles." : "")}
      </p>
    </div>
  );
}

export function ToolPrivacy() {
  return (
    <p className="flex items-center gap-2 text-[13px] leading-5 text-v3-muted">
      <LockKeyhole size={14} className="shrink-0" aria-hidden="true" />
      Sin registro. Los datos del cálculo no se envían a Ruka.
    </p>
  );
}

export function WorkingState({ example }: { example: boolean }) {
  return (
    <span data-tone={example ? "info" : "ok"} className="v3-badge">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current"
      />
      {example ? "Ejemplo editable" : "Tus datos · cálculo en vivo"}
    </span>
  );
}
