import { useRef, type KeyboardEvent } from "react";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { V3_INDUSTRIES, V3_INDUSTRY_ORDER } from "@/content/v3/industries";
import { cn } from "@/lib/utils";
import "@/styles/v3/industry.css";

type V3IndustrySwitchProps = {
  /** Visible label before the options. */
  label?: string;
  className?: string;
};

/**
 * «Mira el ejemplo de: Retail · Restaurante · Hotel». A radio group: the choice redraws the example business of
 * the whole page (hero invoice, task scenes, steps and close). Arrows move and select, as a native radio group.
 */
export function V3IndustrySwitch({ label = "Mira el ejemplo de", className }: V3IndustrySwitchProps) {
  const { industry, setIndustry } = useV3Industry();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const current = V3_INDUSTRY_ORDER.indexOf(industry);
    const next = (current + step + V3_INDUSTRY_ORDER.length) % V3_INDUSTRY_ORDER.length;
    setIndustry(V3_INDUSTRY_ORDER[next]);
    refs.current[next]?.focus();
  };

  return (
    <div className={cn("v3-ind", className)}>
      <span className="v3-ind__label">{label}</span>
      <div role="radiogroup" aria-label={label} className="v3-ind__group" onKeyDown={onKeyDown}>
        {V3_INDUSTRY_ORDER.map((key, index) => {
          const selected = key === industry;
          return (
            <button
              key={key}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              data-state={selected ? "on" : "off"}
              className="v3-ind__option"
              onClick={() => {
                if (!selected) setIndustry(key);
              }}
            >
              {V3_INDUSTRIES[key].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
