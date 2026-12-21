import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { supplierCsv } from "@/utils/supplierWorkspace";

/** The quiet button of the directory: the solid one is left to the page's next step. */
export const supplierButton = "v3-btn v3-btn--ghost v3-btn--sm v3-btn--touch";
export const supplierInput = "v3-input";

export function SupplierCopy({
  text,
  label,
  success = "Copiado",
  className = "",
}: {
  text: string;
  label: string;
  success?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState("");
  const [failed, setFailed] = useState(false);
  const done = copied === text;
  async function copy() {
    setFailed(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
    } catch {
      setCopied("");
      setFailed(true);
    }
  }
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => void copy()}
        className={`${supplierButton} w-full`}
        aria-label={label}
      >
        {done ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
        {done ? success : label}
      </button>
      <span role="status" className="sr-only">
        {done ? "Texto copiado al portapapeles." : ""}
      </span>
      {failed && (
        <div className="mt-3">
          <p role="alert" data-tone="danger" className="v3-hint">
            No pudimos copiar. Selecciona el texto de abajo y cópialo
            manualmente.
          </p>
          <textarea
            readOnly
            aria-label={`Texto para ${label.toLowerCase()}`}
            value={text}
            rows={Math.min(5, text.split("\n").length + 1)}
            className={`${supplierInput} mt-2`}
          />
        </div>
      )}
    </div>
  );
}

export function SupplierDownload({
  rows,
  filename,
  label = "Descargar ficha CSV",
}: {
  rows: (string | number)[][];
  filename: string;
  label?: string;
}) {
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  function download() {
    let url: string | undefined;
    let a: HTMLAnchorElement | undefined;
    try {
      url = URL.createObjectURL(
        new Blob([supplierCsv(rows)], { type: "text/csv;charset=utf-8" }),
      );
      a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.append(a);
      a.click();
      setFailed(false);
      setNotice(`${filename} preparado para descargar.`);
    } catch {
      setFailed(true);
      setNotice(
        "No pudimos preparar el archivo. Puedes copiar los datos de la ficha o reintentar.",
      );
    } finally {
      a?.remove();
      if (url) URL.revokeObjectURL(url);
    }
  }
  return (
    <div>
      <button type="button" className={supplierButton} onClick={download}>
        <Download size={16} aria-hidden="true" />
        {label}
      </button>
      <p
        role={failed ? "alert" : "status"}
        data-tone={failed ? "danger" : undefined}
        className={
          notice
            ? "v3-hint"
            : "sr-only"
        }
      >
        {notice}
      </p>
    </div>
  );
}
