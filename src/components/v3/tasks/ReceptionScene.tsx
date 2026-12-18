import { Lock } from "lucide-react";
import { V3_HERO_RECEPTION_LINE } from "@/content/v3/hero";
import { vars } from "@/components/v3/tasks/sceneParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { cn } from "@/lib/utils";
import "@/styles/v3/reception.css";

/** Boxes per layer of the pallet: five for a large delivery, four for a small one, so the stack stays tall. */
const columnsFor = (units: number) => Math.min(units, units > 12 ? 5 : 4);

/**
 * «Revisar lo que recibo» · «Las cajas no mienten». The delivery itself is the hero: a pallet with one box per
 * unit on the invoice line. The boxes drop in, bottom layer first; the ones that never came stay as empty
 * outlines that pulse once. Beside it, the count as a fraction, what is missing and the payment held.
 */
export function ReceptionScene() {
  const { seed } = useV3Industry();
  const line = seed.hero.lines[V3_HERO_RECEPTION_LINE];
  const billed = line.qty;
  const received = Math.min(seed.hero.receivedUnits, billed);
  const missing = billed - received;
  const columns = columnsFor(billed);
  const rows = Math.ceil(billed / columns);
  // Bottom layer first, left to right: the slot index is also the order in which each box drops, so the
  // units that never came are the last slots, on top of the pallet.
  const slots = Array.from({ length: billed }, (_, index) => index < received);

  return (
    <div className="v3-rcp" data-cols={columns} style={vars({ "--cols": columns, "--rows": rows, "--n": received })}>
      <div className="v3-rcp-stage">
        <span className="v3-rcp-floor" />
        <span className="v3-rcp-pallet">
          <i />
          <i />
          <i />
        </span>
        <ul className="v3-rcp-stack">
          {slots.map((arrived, slot) => (
            <li
              key={slot}
              className={cn("v3-rcp-slot", arrived ? "v3-rcp-box" : "v3-rcp-gap")}
              style={vars({ "--c": slot % columns, "--l": Math.floor(slot / columns), "--r": arrived ? slot : slot - received })}
            >
              {arrived ? <i className="v3-rcp-box__label" /> : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="v3-rcp-count">
        <p className="v3-rcp-count__what">{line.supply}</p>
        <p className="v3-rcp-count__fraction">
          <b>{received}</b>
          <span>/ {billed}</span>
        </p>
        <p className="v3-rcp-count__missing">Faltan {missing}</p>
        <p className="v3-rcp-held">
          <span className="v3-rcp-held__lock">
            <Lock strokeWidth={2.4} />
          </span>
          Pago retenido
        </p>
      </div>
    </div>
  );
}
