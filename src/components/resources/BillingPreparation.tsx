import { useState } from "react";
import { Check, Download, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import {
  billingPreparation,
  billingPreparationText,
} from "@/content/billingExperience";

export function BillingPreparation() {
  const [checked, setChecked] = useState<string[]>([]);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  function download() {
    setDownloadError(false);
    let url: string | undefined;
    let link: HTMLAnchorElement | undefined;
    try {
      url = URL.createObjectURL(
        new Blob([billingPreparationText(checked)], {
          type: "text/plain;charset=utf-8",
        }),
      );
      link = document.createElement("a");
      link.href = url;
      link.download = "ruka-preparar-facturacion.txt";
      document.body.appendChild(link);
      link.click();
      setDownloaded(true);
    } catch {
      setDownloadError(true);
      setDownloaded(false);
    } finally {
      link?.remove();
      if (url) {
        const downloadUrl = url;
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      }
    }
  }
  return (
    <section
      id="preparar"
      aria-labelledby="billing-prepare-title"
      className="v3-section"
    >
      <div className="v3-container grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div>
          <h2
            id="billing-prepare-title"
            className="v3-h2"
          >
            Empieza con lo necesario. Te ayudamos con el resto.
          </h2>
          <p className="v3-lead v3-section__lead">
            Marca lo que ya tienes identificado. Puedes llevarte la pauta para
            revisarla con tu equipo.
          </p>
          <Link
            to="/ayuda/comenzar-rukafactura"
            className="v3-text-link mt-5"
          >
            Leer la guía de primera emisión
          </Link>
          <p className="mt-5 max-w-md text-sm leading-6 text-v3-muted">
            No necesitas tener todo resuelto para conversar. No nos envíes
            contraseñas ni certificados por correo.
          </p>
        </div>
        <div className="v3-card v3-card--panel self-start">
          <fieldset>
            <legend className="v3-h3 mb-4">
              Mi preparación
            </legend>
            <div className="space-y-2">
              {billingPreparation.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-start gap-4 rounded-v3-md border border-v3-line p-4 transition-colors duration-150 hover:bg-v3-wash has-[:checked]:border-v3-line-strong has-[:checked]:bg-v3-wash motion-reduce:transition-none"
                >
                  <input
                    type="checkbox"
                    className="v3-mkt-check mt-0.5"
                    checked={checked.includes(item.id)}
                    onChange={(event) => {
                      setChecked((previous) =>
                        event.target.checked
                          ? [...previous, item.id]
                          : previous.filter((id) => id !== item.id),
                      );
                      setDownloaded(false);
                    }}
                  />
                  <span>
                    <span className="block font-semibold text-v3-fg">{item.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-v3-soft">
                      {item.detail}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p
            className="mt-5 text-sm font-semibold text-v3-accent"
            role="status"
          >
            {checked.length} de {billingPreparation.length} puntos identificados
            {checked.length === billingPreparation.length
              ? ". Ya tienes una pauta para conversar."
              : ". Puedes completar el resto con tu equipo."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={download}
              className="v3-btn"
            >
              {downloaded ? (
                <Check size={17} aria-hidden="true" />
              ) : (
                <Download size={17} aria-hidden="true" />
              )}
              {downloaded ? "Pauta descargada" : "Descargar mi pauta"}
            </button>
            <button
              type="button"
              disabled={!checked.length && !downloaded && !downloadError}
              onClick={() => {
                setChecked([]);
                setDownloaded(false);
                setDownloadError(false);
              }}
              className="v3-btn v3-btn--ghost"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Reiniciar
            </button>
          </div>
          {downloadError && (
            <div className="mt-4">
              <p role="alert" data-tone="danger" className="v3-hint">
                No pudimos descargar la pauta. Puedes seleccionarla y copiarla
                aquí.
              </p>
              <textarea
                readOnly
                aria-label="Pauta para copiar"
                value={billingPreparationText(checked)}
                className="v3-input mt-3 min-h-48"
              />
            </div>
          )}
          <p className="v3-hint !mt-5">
            Descarga en texto (.txt), editable con tu equipo. Tu selección no se
            guarda ni se envía. Esta pauta no verifica ni certifica la
            habilitación ante el SII.
          </p>
        </div>
      </div>
    </section>
  );
}
