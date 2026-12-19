import { Sparkles } from "lucide-react";
import { Sheet, vars } from "@/components/v3/tasks/sceneParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { cn } from "@/lib/utils";
import "@/styles/v3/supplies.css";

/** Short form of the base unit, after a price: «$740 /kg». */
const UNIT_SHORT: Record<string, string> = { Kilogramo: "kg", Unidad: "un", Litro: "L" };

/*
 * Connectors, drawn in the units of the canvas (1 = 1em). They follow the sheet geometry of supplies.css:
 * desktop, three lines of 7 units at y 13 / 21.5 / 30 that end at x 20, the IA mark at (24, 25) and the master
 * from x 28.5; phones, three lines of 7 units at y 2 / 9.4 / 16.8 that start at x 3, the mark at (15.5, 26.4)
 * and the master from y 30.6.
 */
const WIDE_ENDS = [16.5, 25, 33.5];
const WIDE_LINKS = WIDE_ENDS.map((y) => `M20.3 ${y}C22.6 ${y} 21.6 25 24 25`);
const NARROW_ENDS = [5.5, 12.9, 20.3];
const NARROW_LINKS = NARROW_ENDS.map((y) => `M2.9 ${y}H2.3Q1 ${y} 1 ${y + 1.3}V24.4Q1 26.4 3 26.4H15.5`);

/**
 * «Ordenar mis productos»: three invoice lines that name one product three ways, and the master product the
 * agent groups them under, with the price of each supplier brought to the same base unit.
 */
export function SuppliesScene() {
  const { supplies } = useV3Industry().scenes;
  const unit = UNIT_SHORT[supplies.unit] ?? supplies.unit.toLowerCase();
  const prices = supplies.aliases.map((alias) => alias.unitPrice);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  // The bars start from a common floor, so a gap of a few percent still reads at a glance.
  const width = (price: number) => (high === low ? 100 : 60 + (40 * (price - low)) / (high - low));

  return (
    <>
      <p className="v3-sup-cap v3-sup-cap--raw v3-tasks-settle">Así llega en tus facturas</p>
      <p className="v3-sup-cap v3-sup-cap--master v3-tasks-settle" style={vars({ "--r": 3 })}>
        Así lo ordena Ruka
      </p>

      {supplies.aliases.map((alias, index) => (
        <Sheet key={alias.folio} name={`supplies-line-${index}`} order={index}>
          <div className="v3-sup-line">
            <p className="v3-sup-line__head">
              <b>{alias.vendor}</b>
              <span>Folio {alias.folio}</span>
            </p>
            <p className="v3-sup-raw">{alias.raw}</p>
            <p className="v3-sup-line__foot">
              <span className="v3-sup-pack">{alias.pack}</span>
              <b>{alias.priceLabel}</b>
            </p>
          </div>
        </Sheet>
      ))}

      <div className="v3-sup-links">
        <svg className="v3-sup-links__wide" viewBox="0 0 50 50" fill="none">
          {WIDE_LINKS.map((d, index) => (
            <path key={d} className="v3-sup-link" pathLength={1} d={d} style={vars({ "--r": index })} />
          ))}
          {WIDE_ENDS.map((y, index) => (
            <circle key={y} className="v3-sup-dot" cx={20.3} cy={y} r={0.32} style={vars({ "--r": index })} />
          ))}
          <path className="v3-sup-link v3-sup-link--out" pathLength={1} d="M24.5 25H28.1" />
        </svg>
        <svg className="v3-sup-links__narrow" viewBox="0 0 31 50" fill="none">
          {NARROW_LINKS.map((d, index) => (
            <path key={d} className="v3-sup-link" pathLength={1} d={d} style={vars({ "--r": index })} />
          ))}
          {NARROW_ENDS.map((y, index) => (
            <circle key={y} className="v3-sup-dot" cx={2.9} cy={y} r={0.32} style={vars({ "--r": index })} />
          ))}
          <path className="v3-sup-link v3-sup-link--out" pathLength={1} d="M15.5 26.8V30.4" />
        </svg>
      </div>

      <div className="v3-sup-node">
        <span className="v3-sup-node__mark">
          <Sparkles />
          IA
        </span>
      </div>

      <Sheet name="supplies-master" order={3} mirror>
        <div className="v3-sup-master">
          <p className="v3-sup-master__kind">
            <span>{supplies.word} maestro</span>
            <span className="v3-sup-ai">
              <Sparkles />
              {supplies.aliases.length} nombres agrupados
            </span>
          </p>
          <p className="v3-tasks-title v3-sup-master__name">{supplies.master}</p>
          <p className="v3-sup-master__meta">
            Unidad base: <b>{supplies.unit}</b>
          </p>

          <p className="v3-sup-master__label">Precio por {supplies.unit.toLowerCase()}</p>
          <ul className="v3-sup-rows">
            {supplies.aliases.map((alias, index) => {
              const best = alias.vendor === supplies.cheapestVendor;
              return (
                <li key={alias.folio} className={cn("v3-sup-row", best && "is-best")} style={vars({ "--r": index, "--w": width(alias.unitPrice) })}>
                  <span className="v3-sup-row__vendor">{alias.vendor}</span>
                  <b className="v3-sup-row__price">
                    {alias.unitPriceLabel}
                    <small> /{unit}</small>
                  </b>
                  <span className="v3-sup-bar">
                    <i />
                  </span>
                  <span className="v3-sup-row__math">
                    {alias.pack} a {alias.priceLabel}
                    {best ? <em>Más barato</em> : null}
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="v3-sup-spread v3-tasks-settle" style={vars({ "--r": 4 })}>
            El más caro cuesta <b>{supplies.spread} más</b>
          </p>
        </div>
      </Sheet>
    </>
  );
}
