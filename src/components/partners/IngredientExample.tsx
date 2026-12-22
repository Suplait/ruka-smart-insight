import { useState } from "react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { ingredientExamples, unitCost } from "@/content/partnersContent";

const money = (value: number) => `$${new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 }).format(value)}`;

/** Educational calculation, not a replica of the product or an API response. */
export function IngredientExample() {
  const [index, setIndex] = useState(0);
  const [normalized, setNormalized] = useState(true);
  const example = ingredientExamples[index];
  return (
    <figure className="v3-card v3-card--panel" aria-label="Ejemplo de homologación y costo unitario">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-sm font-medium text-v3-soft">Un mismo insumo. Dos formatos.</p>
        <button className="v3-text-link text-sm" onClick={() => setIndex((index + 1) % ingredientExamples.length)} type="button">
          Otro ejemplo <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
      <div className="v3-seg v3-seg--block mt-3" role="group" aria-label="Cómo comparar los precios">
        {[false, true].map((value) => (
          <button key={String(value)} type="button" aria-pressed={normalized === value} onClick={() => setNormalized(value)} className="v3-seg__item !px-2">
            {value ? "Costo unitario" : "Precio del envase"}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <dl className="mt-3 divide-y divide-v3-line">
          {example.purchases.map((purchase) => (
            <div key={purchase.name} className="flex items-center justify-between gap-3 py-4">
              <dt className="min-w-0 text-sm leading-6">
                <span className="block font-semibold text-v3-fg">{purchase.name}</span>
                <span className="text-v3-muted">{purchase.pack}</span>
              </dt>
              <dd className="shrink-0 text-right">
                <span className="text-xl font-semibold tabular-nums text-v3-fg sm:text-2xl">{money(normalized ? unitCost(purchase) : purchase.price)}</span>
                <span className="v3-micro block leading-6 text-v3-muted">por {normalized ? example.unit : "envase"}</span>
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex justify-center pb-3">
          <ArrowDown size={20} className="text-v3-accent" aria-hidden="true" />
        </div>
        <div className="rounded-v3-md bg-v3-wash px-4 py-5 text-center">
          <p className="v3-micro text-v3-accent">Insumo maestro</p>
          <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-v3-fg">{example.name}</p>
          <p className="mt-2 flex items-center justify-center gap-2 text-sm leading-6 text-v3-soft">
            <Check size={16} className="shrink-0 text-v3-accent" aria-hidden="true" />
            {normalized ? `Costos comparables por ${example.unit}.` : "El precio del envase no cuenta toda la historia."}
          </p>
        </div>
      </div>
      <figcaption className="v3-micro mt-5 !font-normal text-v3-muted">
        Ejemplo ilustrativo en CLP, con valores netos. Las equivalencias se definen según cada producto; no se compara solo por el nombre.
      </figcaption>
    </figure>
  );
}
