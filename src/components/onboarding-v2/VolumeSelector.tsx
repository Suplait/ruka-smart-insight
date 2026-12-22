import { Check } from "lucide-react";
import { V3Badge } from "@/components/v3/ds/V3Surface";
import { cn } from "@/lib/utils";
import { VOLUME_OPTIONS } from "@/components/onboarding-v2/onboardingV2Data";

type VolumeSelectorProps = {
  selectedCount: number;
  onChange: (count: number) => void;
};

export function VolumeSelector({ selectedCount, onChange }: VolumeSelectorProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="v3-h3 max-w-[34ch]">¿En qué tramo está tu volumen mensual de facturas de compra?</legend>
      <p className="mt-2 text-v3-soft">Elige una aproximación. Confirmaremos el volumen contigo en la llamada.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4" role="radiogroup" aria-label="Volumen mensual de facturas de compra">
        {VOLUME_OPTIONS.map((option) => {
          const isSelected = selectedCount === option.value;
          const isFeatured = "featured" in option && option.featured;

          return (
            <label key={option.value} className="relative block cursor-pointer">
              <input
                className="peer sr-only"
                type="radio"
                name="invoice-volume"
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
              />
              <span
                className={cn(
                  "flex h-full flex-col rounded-v3-lg border p-5 motion-safe:transition-colors motion-safe:duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-v3-accent sm:min-h-48 sm:p-6",
                  isSelected
                    ? "border-v3-accent bg-v3-wash shadow-[inset_0_0_0_1px_var(--v3-brand-soft)]"
                    : "border-v3-line-strong bg-v3-raise hover:border-v3-control",
                )}
              >
                <span className="flex w-full items-start justify-between gap-3">
                  <span className="v3-h3">{option.name}</span>
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                      isSelected ? "border-v3-brand bg-v3-brand text-v3-fg" : "border-v3-control text-transparent",
                    )}
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                </span>

                <span className="mt-2 block text-[15px] leading-6 text-v3-soft">{option.volume}</span>
                {isFeatured ? <V3Badge className="mt-3">Más elegido</V3Badge> : null}

                <span className="mt-auto flex items-baseline gap-1.5 pt-5">
                  <span className="v3-num text-2xl font-semibold tracking-[-0.03em] text-v3-fg">{option.price}</span>
                  {option.priceDetail ? <span className="text-sm text-v3-muted">{option.priceDetail}</span> : null}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
