import { Check } from "lucide-react";
import { Sheet, vars, type SceneProps } from "@/components/v3/platform/platformParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { clp, count } from "@/components/v3/ui/v3Format";
import type { V3Industry } from "@/content/v3/industries";
import "@/styles/v3/plat-billing.css";

/*
 * «Facturación»: one Chilean electronic invoice, impeccable. The business's own factura, with the red RUT box
 * every Chilean knows; three products of its catalog snap into the lines, the total rolls up and the SII stamp
 * lands. Behind it, the other documents it emits peek out as the tabs of a stack.
 *
 * The first line is what the business sells (`seed.costs`); the other two are local to this scene. Neto, IVA
 * and total are derived here, so the sheet adds up in every industry.
 */

type CatalogItem = { name: string; qty: number; price: number };

/**
 * The two other products of each catalog, as the business bills them to a company, and where the one it sells
 * most (`seed.costs`) goes among them.
 */
const CATALOG: Record<V3Industry, { city: string; qty: number; at: number; more: readonly [CatalogItem, CatalogItem] }> = {
  retail: {
    city: "Santiago",
    qty: 12,
    at: 0,
    more: [
      { name: "Papel higiénico 4 un", qty: 24, price: 3_290 },
      { name: "Lavaloza 750 ml", qty: 36, price: 1_890 },
    ],
  },
  restaurantes: {
    city: "Providencia",
    qty: 40,
    at: 0,
    more: [
      { name: "Café americano", qty: 40, price: 2_500 },
      { name: "Sándwich de ave", qty: 40, price: 3_900 },
    ],
  },
  hoteles: {
    city: "Viña del Mar",
    qty: 12,
    at: 1,
    more: [
      { name: "Habitación doble", qty: 6, price: 68_000 },
      { name: "Salón de eventos", qty: 1, price: 180_000 },
    ],
  },
};

/** The other documents of the stack, front to back. */
const DOCUMENTS = ["Boleta", "Nota de crédito", "Guía"] as const;

/** «76482915-8» → «76.482.915-8». */
const rut = (value: string) => {
  const [body, dv] = value.split("-");
  return `${count(Number(body))}-${dv}`;
};

/** One rolling digit: two turns of 0–9 that stop on `digit`; the static characters stay as they are. */
function Odometer({ value }: { value: string }) {
  const chars = [...value];
  const digits = chars.filter((char) => /\d/.test(char)).length;
  let seen = 0;
  return (
    <span className="v3-pbl-odo">
      {chars.map((char, index) => {
        if (!/\d/.test(char)) return <span key={index}>{char}</span>;
        seen += 1;
        return (
          <span key={index} className="v3-pbl-odo__col" style={vars({ "--v": Number(char), "--c": digits - seen })}>
            <span className="v3-pbl-odo__reel">
              {Array.from({ length: 20 }, (_, n) => (
                <span key={n}>{n % 10}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function BillingModuleScene(_props: SceneProps) {
  const { industry, seed } = useV3Industry();
  const catalog = CATALOG[industry];
  const lines: CatalogItem[] = [...catalog.more];
  lines.splice(catalog.at, 0, { name: seed.costs.name, qty: catalog.qty, price: seed.costs.price });
  const net = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  const vat = Math.round(net * 0.19);
  const total = net + vat;

  return (
    <div className="v3-pbl">
      {DOCUMENTS.map((name, index) => (
        <Sheet key={name} name={`pbl-back-${index + 1}`} order={index + 1} className="v3-pbl-back">
          <span className="v3-pbl-tab">{name}</span>
        </Sheet>
      ))}

      <Sheet name="pbl-doc" order={0} mirror className="v3-pbl-doc">
        <span className="v3-pbl-tab v3-pbl-tab--front">Factura</span>

        <div className="v3-pbl-top">
          <p className="v3-pbl-issuer">
            <span className="v3-pbl-mark">{seed.initials}</span>
            <b>{seed.company}</b>
          </p>
          <div className="v3-pbl-box">
            <div className="v3-pbl-rut">
              <p>R.U.T.: {rut(seed.companyRut)}</p>
              <p>Factura electrónica</p>
              <p>N° 1.024</p>
            </div>
            <p className="v3-pbl-sii">S.I.I. – {catalog.city}</p>
          </div>
        </div>

        <ul className="v3-pbl-lines">
          {lines.map((line, index) => (
            <li key={line.name} className="v3-pbl-line" style={vars({ "--r": index })}>
              <span className="v3-pbl-item">{line.name}</span>
              <span className="v3-pbl-qty">{count(line.qty)}</span>
              <b className="v3-pbl-amt">{clp(line.qty * line.price)}</b>
            </li>
          ))}
        </ul>

        <div className="v3-pbl-foot">
          <p className="v3-pbl-stamp">
            <Check />
            Aceptada por el SII
          </p>
          <div className="v3-pbl-sum">
            <p className="v3-pbl-sub">
              Neto {clp(net)} · IVA {clp(vat)}
            </p>
            <p className="v3-pbl-total">
              <span>Total</span>
              <Odometer value={clp(total)} />
            </p>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
