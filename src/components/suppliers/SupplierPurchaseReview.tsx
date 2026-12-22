import { useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { V3Callout, V3CardLink } from "@/components/v3/ds/V3Surface";
import type { SupplierProfile } from "@/types/supplier";
import {
  SupplierCopy,
  SupplierDownload,
  supplierButton,
} from "./SupplierActions";
import { supplierHeading, supplierSection } from "./supplierStyles";
import { supplierUrl } from "@/utils/supplierWorkspace";

/** A personal checklist, not a verification, assessment or payment authorization. */
export function SupplierPurchaseReview({
  profile,
}: {
  profile: SupplierProfile;
}) {
  const [checked, setChecked] = useState<string[]>([]);
  const [pendingOnly, setPendingOnly] = useState(false);
  const [previous, setPrevious] = useState<string[] | null>(null);
  const completed = checked.length === profile.checks.length;
  const review = `${profile.legalName}\nRUT: ${profile.rut}\nRevisión personal de compra\n${profile.checks.map((check) => `${checked.includes(check.title) ? "Revisado" : "Pendiente"}: ${check.title}\n${check.text}`).join("\n\n")}\n\nNo certifica al proveedor ni autoriza un pago.\n${supplierUrl(profile)}`;
  return (
    <section
      id="compra"
      data-supplier-section
      className={supplierSection}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className={supplierHeading}>
            De la ficha a tu compra
          </h2>
          <p className="mt-3 max-w-xl leading-7 text-v3-soft">
            Antes de registrar el documento, revisa estos puntos con tu equipo.
          </p>
        </div>
        <span
          role="status"
          data-tone={completed ? "ok" : "info"}
          className="v3-badge tabular-nums"
        >
          {checked.length} de {profile.checks.length} revisados
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-v3-muted">
        Consejos de Ruka, no condiciones comerciales del proveedor.
      </p>
      <div className="mt-5 flex items-center justify-between gap-4">
        <progress
          className="h-2 w-40 appearance-none overflow-hidden rounded-full border-0 bg-v3-line-strong [&::-moz-progress-bar]:bg-v3-accent [&::-webkit-progress-bar]:bg-v3-line-strong [&::-webkit-progress-value]:bg-v3-accent"
          value={checked.length}
          max={profile.checks.length}
          aria-label="Progreso de revisión personal"
        />
        <button
          type="button"
          aria-pressed={pendingOnly}
          className={supplierButton}
          onClick={() => setPendingOnly((value) => !value)}
        >
          {pendingOnly ? "Ver todos los puntos" : "Solo pendientes"}
        </button>
      </div>
      {completed && (
        <V3Callout role="status" tone="ok" className="mt-5">
          Marcaste todos los puntos. Puedes guardar tu revisión; esto no valida
          al proveedor ni autoriza el pago.
        </V3Callout>
      )}
      <div className="mt-5 divide-y divide-v3-line overflow-clip rounded-v3-lg border border-v3-line">
        {profile.checks.map((check, index) => (
          <label
            key={check.title}
            hidden={pendingOnly && checked.includes(check.title)}
            className={`${pendingOnly && checked.includes(check.title) ? "hidden" : "flex"} cursor-pointer items-start gap-4 p-5 transition-colors hover:bg-v3-wash has-[:checked]:bg-v3-wash motion-reduce:transition-none sm:px-6`}
          >
            <input
              type="checkbox"
              checked={checked.includes(check.title)}
              onChange={(event) => {
                setPrevious(null);
                setChecked((values) =>
                  event.target.checked
                    ? [...values, check.title]
                    : values.filter((value) => value !== check.title),
                );
              }}
              className="v3-mkt-check mt-0.5"
              aria-label={`Revisado: ${check.title}`}
            />
            <span className="min-w-0">
              <span className="block font-semibold">
                <span className="mr-2 text-sm font-normal tabular-nums text-v3-muted">
                  0{index + 1}
                </span>
                {check.title}
              </span>
              <span className="mt-2 block max-w-2xl text-sm leading-7 text-v3-soft">
                {check.text}
              </span>
            </span>
          </label>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="v3-hint !mt-0 max-w-lg">
          Tu revisión es orientativa y se reinicia al salir de la ficha. No
          certifica al proveedor ni autoriza un pago.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPrevious(checked);
              setChecked([]);
            }}
            disabled={!checked.length}
            className={supplierButton}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reiniciar
          </button>
          {previous && (
            <button
              type="button"
              className={supplierButton}
              onClick={() => {
                setChecked(previous);
                setPrevious(null);
              }}
            >
              Deshacer reinicio
            </button>
          )}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-start gap-2">
        <SupplierCopy
          text={review}
          label="Copiar mi revisión"
          success="Revisión copiada"
        />
        <SupplierDownload
          rows={[
            [
              "Empresa",
              "RUT",
              "Punto",
              "Estado personal",
              "Detalle",
              "Ficha",
              "Alcance",
            ],
            ...profile.checks.map((check) => [
              profile.legalName,
              profile.rut,
              check.title,
              checked.includes(check.title) ? "Revisado" : "Pendiente",
              check.text,
              supplierUrl(profile),
              "Revisión personal. No certifica al proveedor ni autoriza un pago.",
            ]),
          ]}
          filename={`ruka-${profile.rut}-mi-revision.csv`}
          label="Descargar mi revisión CSV"
        />
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <V3CardLink
          to="/herramientas/costo-unitario"
          className="md:!p-6"
        >
          <span className="flex items-center justify-between gap-3 font-semibold">
            Comparar costo por unidad
            <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-v3-accent" />
          </span>
          <span className="mt-2 block text-sm leading-6 text-v3-soft">
            Cuando cambian el envase, la cantidad o el precio.
          </span>
        </V3CardLink>
        <V3CardLink
          to="/herramientas/conciliar-factura-orden-recepcion"
          className="md:!p-6"
        >
          <span className="flex items-center justify-between gap-3 font-semibold">
            Revisar una diferencia
            <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-v3-accent" />
          </span>
          <span className="mt-2 block text-sm leading-6 text-v3-soft">
            Cruza pedido, factura y recepción con un ejemplo editable.
          </span>
        </V3CardLink>
        <V3CardLink
          to="/herramientas/consultar-correo-intercambio-sii"
          className="md:!p-6"
        >
          <span className="flex items-center justify-between gap-3 font-semibold">
            Consultar correo de intercambio SII
            <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-v3-accent" />
          </span>
          <span className="mt-2 block text-sm leading-6 text-v3-soft">
            Busca por RUT la casilla donde una empresa recibe el XML de sus facturas.
          </span>
        </V3CardLink>
      </div>
    </section>
  );
}
