import { Check, Landmark, Lock, Table2 } from "lucide-react";
import { Sheet, vars } from "@/components/v3/tasks/sceneParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { clp, plural } from "@/components/v3/ui/v3Format";
import { V3_BANK_FORMATS } from "@/content/v3/portal";
import { cn } from "@/lib/utils";
import "@/styles/v3/payments.css";

/** «$224.910» → 224910. */
const amount = (label: string) => Number(label.replace(/\D/g, ""));

/** «Distribuidora Andina Ltda.» → «Distribuidora Andina»: the chip carries the name people use. */
const short = (vendor: string) => vendor.replace(/\s+(Ltda\.|Limitada|S\.A\.|SpA)$/i, "");

/** «Banco de Chile» → «banco-de-chile». */
const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

type Chip = { key: string; vendor: string; amount: number; held: boolean; tick: number };

/**
 * A figure that rolls to its next value at each tick, like a counter. One wrapper per tick, each moving one row:
 * the final state is the resting one, so the server HTML, reduced motion and a scene already seen show the end.
 */
function Roll({ values, className }: { values: string[]; className?: string }) {
  const column = (
    <span className="v3-pay-roll__col">
      {values.map((value, index) => (
        <span key={index}>{value}</span>
      ))}
    </span>
  );
  const rolled = values.slice(1).reduceRight(
    (inner, _value, index) => (
      <span className="v3-pay-roll__step" style={vars({ "--t": index })}>
        {inner}
      </span>
    ),
    column,
  );
  return <span className={cn("v3-pay-roll", className)}>{rolled}</span>;
}

/**
 * «Pagar a mis proveedores»: you tick what to pay and the file for your bank comes out, its total counting up
 * with each tick. One invoice is held (its price is under review) and cannot be ticked. You pay, in your bank.
 */
export function PaymentsScene() {
  const { scenes, hero } = useV3Industry();
  const { payments, invoice } = scenes;
  const bank = V3_BANK_FORMATS.find((entry) => entry.bank === hero.payroll.bank);
  const format = bank?.formats.find((entry) => entry.grouping === "Por proveedor") ?? bank?.formats[0];
  const file = `nomina-${slug(hero.payroll.bank)}.${(format?.kind ?? "XLSX").toLowerCase()}`;

  // The invoices you tick, in order; the held invoice of the scene sits right after its issuer's.
  const chips: Chip[] = payments.rows
    .filter((row) => row.checked)
    .map((row, index) => ({ key: row.folio, vendor: row.vendor, amount: amount(row.balance), held: false, tick: index }));
  const after = chips.findIndex((chip) => chip.vendor === invoice.issuer);
  const held: Chip = { key: invoice.folio, vendor: invoice.issuer, amount: amount(invoice.total), held: true, tick: Math.max(after, 0) + 0.5 };
  chips.splice(after < 0 ? chips.length : after + 1, 0, held);

  // What the file says after each tick: the running total and the payments (one per supplier: the format groups).
  const ticked = chips.filter((chip) => !chip.held);
  const totals = [0, ...ticked.map((_, index) => ticked.slice(0, index + 1).reduce((sum, chip) => sum + chip.amount, 0))];
  const counts = [0, ...ticked.map((_, index) => new Set(ticked.slice(0, index + 1).map((chip) => chip.vendor)).size)];

  return (
    <>
      {chips.map((chip, index) => (
        <Sheet key={chip.key} name={`pay-chip-${index}`} order={index}>
          <div className={cn("v3-pay-chip", chip.held && "is-held")} style={vars({ "--t": chip.tick })}>
            <span className="v3-pay-box">{chip.held ? <Lock strokeWidth={2.6} /> : <Check strokeWidth={3.4} />}</span>
            <b className="v3-pay-chip__name">{short(chip.vendor)}</b>
            <b className="v3-pay-chip__amount">{clp(chip.amount)}</b>
          </div>
        </Sheet>
      ))}

      <div className="v3-tasks-sheet v3-tasks-sheet--pay-file" style={vars({ "--d": 1 })}>
        <span className="v3-tasks-sheet__mirror" />
        <span className="v3-pay-shade">
          <i />
        </span>
        <div className="v3-tasks-sheet__paper v3-pay-file">
          <span className="v3-pay-fold" />
          <p className="v3-pay-file__head">
            <span className="v3-pay-xlsx">
              <Table2 strokeWidth={2.2} />
            </span>
            <b className="v3-pay-file__name">{file}</b>
          </p>

          <div className="v3-pay-grid">
            <p className="v3-pay-grid__row v3-pay-grid__row--head">
              <i />
              <i />
              <i />
            </p>
            {counts.slice(1).map((_, index) => (
              <p key={index} className="v3-pay-grid__row v3-pay-grid__row--fill" style={vars({ "--t": index, "--n": index })}>
                <i />
                <i />
                <i />
              </p>
            ))}
          </div>

          <p className="v3-pay-total">
            <Roll values={totals.map(clp)} />
          </p>
          <p className="v3-pay-count">
            <Check strokeWidth={3} />
            <Roll values={counts.map((n) => plural(n, "pago"))} />
          </p>
        </div>
      </div>

      <p className="v3-pay-bank v3-tasks-settle" style={vars({ "--r": 6 })}>
        <Landmark />
        Lo subes y pagas en tu banco
      </p>
    </>
  );
}
