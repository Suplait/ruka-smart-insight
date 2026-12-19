import { Check, Lock, Mail } from "lucide-react";
import { Sheet, vars } from "@/components/v3/tasks/sceneParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { V3_HERO_PRICE_LINE } from "@/content/v3/hero";
import "@/styles/v3/prices.css";

/*
 * The earlier purchases of the product, as a share of the agreed price: they stay on or under the line, and the
 * one right before the new invoice sits exactly on it, so the last stretch can rise from the line itself.
 */
const HISTORY = [0.985, 1, 0.975, 0.99, 0.98, 1] as const;

/** Horizontal place of a purchase in the chart, in % of its width. */
const X_FROM = 4;
const X_TO = 90;

/**
 * «Controlar mis precios de compra» · «La línea que no se cruza». The price of one product over its last
 * purchases, against the agreed price: the new invoice jumps over the line, so its payment is blocked and the
 * supplier is told. One chart on one sheet; the lock lands where the line is crossed.
 */
export function PricesScene() {
  const { scenes, seed } = useV3Industry();
  const { prices } = scenes;
  const agreed = seed.hero.agreedPrice;
  const billed = seed.hero.lines[V3_HERO_PRICE_LINE].price;
  const rise = `+${Math.round((billed / agreed - 1) * 100)}%`;

  // Price → vertical place in the chart (% from the top): the floor a little under the lowest purchase.
  const values = [...HISTORY.map((share) => agreed * share), billed];
  const low = Math.min(...values) - agreed * 0.025;
  const high = billed + agreed * 0.02;
  const y = (price: number) => Math.round(((high - price) / (high - low)) * 1000) / 10;
  const step = (X_TO - X_FROM) / (values.length - 1);
  const points = values.map((price, index) => ({ x: Math.round((X_FROM + index * step) * 10) / 10, y: y(price) }));
  const history = points.slice(0, -1);
  const before = history[history.length - 1];
  const hit = points[points.length - 1];
  const line = y(agreed);

  return (
    <>
      <Sheet name="prices-chart" order={0} mirror>
        <div className="v3-pri">
          <p className="v3-pri__head">
            <b>{prices.product}</b>
            <span>Últimas {values.length} compras</span>
          </p>

          <div className="v3-pri-chart" style={vars({ "--line": line, "--hx": hit.x, "--hy": hit.y })}>
            <span className="v3-pri-zone" />
            <span className="v3-pri-rule" />
            <p className="v3-pri-rule__label">
              Tu acuerdo <b>{prices.agreed}</b>
            </p>

            <svg className="v3-pri-trail" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
              <polyline points={history.map((point) => `${point.x},${point.y}`).join(" ")} vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="v3-pri-rise">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
                <line x1={before.x} y1={before.y} x2={hit.x} y2={hit.y} vectorEffect="non-scaling-stroke" />
              </svg>
            </div>

            {history.map((point, index) => (
              <i key={point.x} className="v3-pri-dot" style={vars({ "--px": point.x, "--py": point.y, "--r": index })} />
            ))}
            <i className="v3-pri-dot v3-pri-dot--hit" style={vars({ "--px": hit.x, "--py": hit.y })} />

            <p className="v3-pri-hit">
              <b>{prices.invoiced}</b>
              <span>{rise}</span>
            </p>
            <p className="v3-pri-stamp">
              <Lock strokeWidth={2.6} />
              Pago bloqueado
            </p>
          </div>
        </div>
      </Sheet>

      <p className="v3-pri-mail">
        <span className="v3-pri-mail__icon">
          <Mail strokeWidth={2.2} />
        </span>
        Aviso enviado al proveedor
        <Check className="v3-pri-mail__check" strokeWidth={3} />
      </p>
    </>
  );
}
