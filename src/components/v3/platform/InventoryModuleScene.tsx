import { Zap } from "lucide-react";
import { Sheet, vars, type SceneProps } from "@/components/v3/platform/platformParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { count } from "@/components/v3/ui/v3Format";
import "@/styles/v3/plat-inventory.css";

/** «86,5» -> 86.5: the quantities of the example rows come printed in es-CL. */
const parse = (value: string) => Number(value.replace(/\./g, "").replace(",", "."));
const qty = (value: number) => (Number.isInteger(value) ? count(value) : value.toFixed(1).replace(".", ","));
/** «Un» -> «un», «Kg» -> «kg», «L» stays. */
const unitOf = (unit: string) => (unit === "L" ? "L" : unit.toLowerCase());

/*
 * The two streams, in units of the canvas (1 = 1em), following the jar of plat-inventory.css.
 * Wide (56 x 42): the jar spans x 21-34, its mouth at y 8; the tap leaves its right side at y 37.7.
 * Phones (31 x 44): the jar spans x 10.5-20.5, its mouth at y 9; the tap leaves its right side at y 37.6.
 */
const WIDE_IN = "M14.2 4.4C20.4 3.9 25 5 26.6 10.2";
const WIDE_OUT = "M35.6 37.7C38.4 37.7 39.2 38.4 40.6 38.4";
const NARROW_IN = "M6.4 5.6C11 5.2 14.4 6.1 15.4 10.8";
const NARROW_OUT = "M21.9 37.7C23 37.7 23 39.2 22.8 40.6";

/**
 * «Inventario teórico» as a jar: the level there should be. The supply with the most money at stake starts the
 * month at its initial stock, the purchases pour in from the top, the sales drain from the tap, and the jar
 * settles where it should be (dashed line). The count sits lower; the hatched gap is the difference.
 */
export function InventoryModuleScene({ data }: SceneProps) {
  const { industry } = useV3Industry();
  const top = data.inventory.rows[0];
  const expected = parse(top.expected);
  const actual = parse(top.actual);
  const unit = unitOf(top.unit);

  // The month that led to the expected stock, derived from it so it always adds up:
  // initial + purchases − consumption = expected.
  const step = top.unit === "Un" ? 6 : 5;
  const initial = Math.round(expected * 0.55);
  const purchases = Math.ceil((expected * 1.25) / step) * step;
  const consumption = initial + purchases - expected;
  const gap = actual - expected;

  // Levels as a share of the jar, which holds the month's peak with some headroom.
  const room = (initial + purchases) * 1.06;
  const level = (value: number) => Math.round((value / room) * 1000) / 10;
  const levels = vars({
    "--l0": level(initial),
    "--l1": level(initial + purchases),
    "--l2": level(expected),
    "--l3": level(actual),
  });
  const sold = industry === "retail" ? "ventas" : "ventas × receta";

  return (
    <div className="v3-pin" style={levels}>
      <div className="v3-pin-top">
        <Sheet name="pin-tag">
          <p className="v3-pin-tag">
            <b>{top.supply}</b>
            <span className="v3-pin-boost">
              <Zap />
              Potenciador
            </span>
          </p>
        </Sheet>
      </div>

      <span className="v3-pin-floor" />

      <div className="v3-pin-jar">
        <span className="v3-pin-glass" />
        <span className="v3-pin-tap" />
        <span className="v3-pin-tube">
          <i className="v3-pin-liquid" />
          <i className="v3-pin-gap" />
        </span>
        <span className="v3-pin-ticks" />
        <span className="v3-pin-gloss" />
        <span className="v3-pin-rim" />

        <span className="v3-pin-scale">
          <span className="v3-pin-start">
            <span className="v3-pin-read">
              <small>Inicio</small>
              <b>{qty(initial)}</b>
            </span>
          </span>

          <span className="v3-pin-diff">
            <b>
              {gap < 0 ? "−" : "+"}
              {qty(Math.abs(gap))}
              <small> {unit}</small>
            </b>
          </span>

          <span className="v3-pin-mark v3-pin-mark--count">
            <span className="v3-pin-read">
              <small>Contaste</small>
              <b>
                {top.actual}
                <small> {unit}</small>
              </b>
            </span>
          </span>

          <span className="v3-pin-mark v3-pin-mark--should">
            <span className="v3-pin-read">
              <small>Debería haber</small>
              <b>
                {top.expected}
                <small> {unit}</small>
              </b>
            </span>
          </span>
        </span>
      </div>

      <div className="v3-pin-flows">
        <svg className="v3-pin-flows__wide" viewBox="0 0 56 42" fill="none">
          <path className="v3-pin-stream v3-pin-stream--in" pathLength={1} d={WIDE_IN} />
          <path className="v3-pin-stream v3-pin-stream--out" pathLength={1} d={WIDE_OUT} />
        </svg>
        <svg className="v3-pin-flows__narrow" viewBox="0 0 31 44" fill="none">
          <path className="v3-pin-stream v3-pin-stream--in" pathLength={1} d={NARROW_IN} />
          <path className="v3-pin-stream v3-pin-stream--out" pathLength={1} d={NARROW_OUT} />
        </svg>
      </div>

      <p className="v3-pin-flow v3-pin-flow--in">
        <b>+{qty(purchases)}</b>
        <small>compras</small>
      </p>
      <p className="v3-pin-flow v3-pin-flow--out">
        <b>−{qty(consumption)}</b>
        <small>{sold}</small>
      </p>
    </div>
  );
}
