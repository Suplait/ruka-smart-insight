import { useState } from "react";
import { Check, Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import { compareSupplierRut } from "@/utils/supplierWorkspace";
import type { SupplierProfile } from "@/types/supplier";
import { supplierButton, supplierInput } from "./SupplierActions";

export function SupplierRutCheck({ profile }: { profile: SupplierProfile }) {
  const [value, setValue] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const result = submitted ? compareSupplierRut(value, profile.rut) : "empty";
  return (
    <section
      id="contrastar-rut"
      aria-labelledby="rut-check-title"
      className="v3-card mt-4 scroll-mt-4"
    >
      <h3 id="rut-check-title" className="v3-h3">
        ¿Es el mismo emisor de tu factura?
      </h3>
      <p className="mt-2 max-w-xl leading-7 text-v3-soft">
        Pega solo el RUT del documento. Lo comparamos con esta ficha, sin subir
        la factura.
      </p>
      <form
        className="mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
      >
        <label
          htmlFor="document-rut"
          className="v3-label"
        >
          RUT que aparece en tu documento
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="document-rut"
            className={`${supplierInput} !w-auto min-w-0 flex-1 basis-48`}
            autoComplete="off"
            spellCheck={false}
            maxLength={24}
            value={value}
            placeholder="Pega o escribe el RUT"
            onChange={(e) => {
              setValue(e.target.value);
              setSubmitted(false);
            }}
            aria-invalid={result === "invalid"}
            aria-describedby="rut-check-help rut-check-result"
          />
          <button className={`${supplierButton} !min-h-12`} type="submit">
            <Search size={16} aria-hidden="true" />
            Comparar RUT
          </button>
          {value && (
            <button
              type="button"
              className={`${supplierButton} !min-h-12`}
              onClick={() => {
                setValue("");
                setSubmitted(false);
                document.getElementById("document-rut")?.focus();
              }}
              aria-label="Limpiar RUT"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <p
          id="rut-check-help"
          className="v3-hint"
        >
          Con o sin puntos y guion. Comparación local, sin consultar al SII.
          Solo se usa en la búsqueda del directorio si eliges buscarlo.
        </p>
      </form>
      <div
        id="rut-check-result"
        role="status"
        aria-atomic="true"
        className={
          submitted
            ? "mt-5 rounded-v3-md border border-v3-line bg-v3-sunk p-4 text-sm leading-6"
            : "sr-only"
        }
      >
        {submitted && result === "empty" && (
          <p>Escribe el RUT del documento para compararlo.</p>
        )}
        {result === "invalid" && (
          <p className="text-v3-danger">
            Revisa el RUT y su dígito verificador. No pudimos reconocer un RUT
            válido.
          </p>
        )}
        {result === "match" && (
          <>
            <p className="flex items-center gap-2 font-semibold text-v3-ok">
              <Check size={18} aria-hidden="true" />
              El RUT coincide con esta ficha.
            </p>
            <p className="mt-1 text-v3-soft">
              Comprueba también la razón social. Esta coincidencia no valida la
              factura ni los datos de pago.
            </p>
          </>
        )}
        {result === "different" && (
          <>
            <p className="font-semibold text-v3-danger">
              Es un RUT distinto al de esta ficha.
            </p>
            <p className="mt-1 text-v3-soft">
              Puede corresponder a otra razón social. No unas los registros solo
              porque los nombres se parecen.
            </p>
            <Link
              className="v3-text-link mt-1"
              to={`/proveedores?q=${encodeURIComponent(value.trim())}`}
            >
              Buscar ese RUT en el directorio
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
