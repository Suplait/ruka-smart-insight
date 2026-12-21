import { Check, FileText } from "lucide-react";
import { Sheet, vars } from "@/components/v3/tasks/sceneParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { clp } from "@/components/v3/ui/v3Format";
import type { V3Industry } from "@/content/v3/industries";
import "@/styles/v3/purchases.css";

type Source = "sii" | "biller";
type Slip = { key: string; vendor: string; total: number; source: Source };

/** "$221.102" -> 221102: the scenes carry their totals as labels. */
const amount = (label: string) => Number(label.replace(/\D/g, ""));
/** «Plásticos Maipú SpA» -> «Plásticos Maipú»: on a slip the legal suffix is noise. */
const short = (vendor: string) => vendor.replace(/\s+(S\.?A\.?|SpA|Ltda\.?|Limitada)$/i, "");

/*
 * Invoices a month, by kind of business: a kitchen receives produce and dairy several times a week, a hotel a
 * little less, a shop less again. Each figure is the five slips on the tray times the deliveries of a month,
 * plus the odd invoice; plausible for the businesses of the page, not a claim.
 */
const DELIVERIES: Record<V3Industry, { rounds: number; extra: number }> = {
  retail: { rounds: 9, extra: 2 },
  restaurantes: { rounds: 12, extra: 4 },
  hoteles: { rounds: 10, extra: 3 },
};

function Mark({ source }: { source: Source }) {
  return source === "sii" ? (
    <span className="v3-pur-mark v3-pur-mark--sii">SII</span>
  ) : (
    <span className="v3-pur-mark v3-pur-mark--biller">
      <FileText />
    </span>
  );
}

/**
 * «Reunir mis facturas de compra»: the tray fills by itself. Invoices drop in one after another from the SII
 * and the biller, the older ones settle into a stack, and the count of the month climbs while nobody types.
 */
export function PurchasesScene() {
  const { industry, scenes } = useV3Industry();
  const [heroRow, rowA, rowB, rowC] = scenes.purchases;
  const second = scenes.payments.rows.find((row) => row.vendor === rowB.vendor && row.folio !== rowB.folio);

  // Newest first: the invoice the rest of the page follows lands last, on top. Two invoices of one supplier
  // never land one after the other, so no two neighbours repeat a name while the tray fills.
  const slips: Slip[] = [
    { key: heroRow.folio, vendor: heroRow.vendor, total: amount(heroRow.total), source: "sii" },
    ...(second ? [{ key: second.folio, vendor: second.vendor, total: amount(second.balance), source: "biller" as const }] : []),
    { key: rowA.folio, vendor: rowA.vendor, total: amount(rowA.total), source: "sii" },
    { key: rowC.folio, vendor: rowC.vendor, total: amount(rowC.total), source: "biller" },
    { key: rowB.folio, vendor: rowB.vendor, total: amount(rowB.total), source: "sii" },
  ];
  const { rounds, extra } = DELIVERIES[industry];
  const month = slips.length * rounds + extra;

  return (
    <>
      <Sheet name="pur-tray" order={0} mirror>
        <div className="v3-pur-tray">
          <p className="v3-pur-tray__head">
            <Mark source="sii" />
            <Mark source="biller" />
            <span className="v3-pur-live">Llegan solas</span>
          </p>
          <ol className="v3-pur-stack">
            {slips.map((slip, index) => (
              <li key={slip.key} className={`v3-pur-slip v3-pur-slip--${index}`}>
                <Mark source={slip.source} />
                <b className="v3-pur-slip__who">{short(slip.vendor)}</b>
                <span className="v3-pur-slip__sum">{clp(slip.total)}</span>
              </li>
            ))}
          </ol>
        </div>
      </Sheet>

      <div className="v3-pur-count" style={vars({ "--v3-pur-n": month })}>
        {/* The figure is drawn by CSS from --v3-pur-n, so it can tick from 0 as the slips land. */}
        <p className="v3-pur-count__n" />
        <p className="v3-pur-count__what">facturas este mes</p>
        <p className="v3-pur-count__typed">
          <Check strokeWidth={3} />0 digitadas
        </p>
      </div>
    </>
  );
}
