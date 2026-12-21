import { Sheet, vars, type SceneProps } from "@/components/v3/platform/platformParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { clp } from "@/components/v3/ui/v3Format";
import type { V3Industry } from "@/content/v3/industries";
import { cn } from "@/lib/utils";
import "@/styles/v3/plat-finance.css";

/*
 * «Finanzas»: what you owe, on one line of time. Every debt of the aging book of platform.ts (Antigüedad CxP)
 * is a disc sized by its amount and placed by its due date: overdue to the left of «Hoy», in pink, the rest to
 * the right, in blue. Under it, one strip with the month's budget of three accounting accounts.
 *
 * The total, the two sums and the discs all come from the same book, so they add up. The over-budget account
 * is derived here; the accounts of platform.ts stay as the other modules quote them.
 */

type Extra = { name: string; spent: number; budget: number };

/** The account that went over this month: the one amber ring of the strip. */
const OVER: Record<V3Industry, Extra> = {
  retail: { name: "Bolsas y embalaje", spent: 336_000, budget: 300_000 },
  restaurantes: { name: "Frutas y verduras", spent: 517_500, budget: 450_000 },
  hoteles: { name: "Insumos de aseo", spent: 648_000, budget: 600_000 },
};

/**
 * Where each debt sits on the line, by «row-bucket» of the aging book, as a share of half the line (−1 oldest,
 * 0 today, +1 furthest ahead). The order follows the buckets (16–30 · 8–15 · 0–7 days late · not yet due); the
 * spacing keeps the discs apart at both sizes of the stage.
 */
const PLACE: Record<string, number> = {
  "3-3": -0.9,
  "2-2": -0.71,
  "3-1": -0.51,
  "1-1": -0.24,
  "0-0": 0.27,
  "2-0": 0.58,
};

/** Fallback place of a debt by bucket, if the book ever gains a cell PLACE does not know. */
const BUCKET_PLACE = [0.42, -0.35, -0.65, -0.88];

const amount = (cell: string) => Number(cell.replace(/\D/g, "")) || 0;

/** Ring of a budget: circumference 100 (pathLength), from twelve o'clock. */
function Ring({ share }: { share: number }) {
  const over = share > 100;
  return (
    <svg className="v3-pfi-ring__svg" viewBox="0 0 40 40" fill="none">
      <circle className="v3-pfi-ring__track" cx={20} cy={20} r={16} />
      <circle className="v3-pfi-ring__fill" cx={20} cy={20} r={16} pathLength={100} style={vars({ "--p": Math.min(share, 100) })} />
      {over ? <circle className="v3-pfi-ring__extra" cx={20} cy={20} r={16} pathLength={100} style={vars({ "--p": share - 100 })} /> : null}
    </svg>
  );
}

export function FinanceModuleScene({ data }: SceneProps) {
  const { industry } = useV3Industry();
  const { finance } = data;
  const over = OVER[industry];

  const debts = finance.rows
    .flatMap((row, rowIndex) =>
      row.cells.map((cell, bucket) => ({ key: `${rowIndex}-${bucket}`, bucket, value: amount(cell) })),
    )
    .filter((debt) => debt.value > 0)
    .map((debt) => ({ ...debt, at: PLACE[debt.key] ?? BUCKET_PLACE[debt.bucket] }))
    .sort((a, b) => a.at - b.at);
  const largest = Math.max(...debts.map((debt) => debt.value));
  const upcoming = debts.filter((debt) => debt.bucket === 0).reduce((sum, debt) => sum + debt.value, 0);
  const overdue = debts.reduce((sum, debt) => sum + debt.value, 0) - upcoming;

  const budgets = [
    ...finance.accounts.slice(0, 2).map((account) => ({ name: account.name, share: account.share })),
    { name: over.name, share: Math.round((over.spent / over.budget) * 100) },
  ];

  return (
    <div className="v3-pfi">
      <Sheet name="pfi-line" order={0}>
        <div className="v3-pfi-main">
          <p className="v3-pfi-total">
            <b>{finance.totals.total}</b>
            <span>por pagar</span>
          </p>

          <div className="v3-pfi-track">
            <span className="v3-pfi-wash" />
            <span className="v3-pfi-axis v3-pfi-axis--late" />
            <span className="v3-pfi-axis v3-pfi-axis--due" />
            <span className="v3-pfi-today">
              <em>Hoy</em>
              <i />
            </span>
            {debts.map((debt, index) => (
              <span
                key={debt.key}
                className={cn("v3-pfi-debt", debt.bucket === 0 ? "is-due" : "is-late")}
                style={vars({ "--at": debt.at, "--s": Math.sqrt(debt.value / largest), "--i": index })}
              />
            ))}
          </div>

          <p className="v3-pfi-sums">
            <span className="v3-pfi-sum is-late">
              <small>Vencido</small>
              <b>{clp(overdue)}</b>
            </span>
            <span className="v3-pfi-sum is-due">
              <small>Por vencer</small>
              <b>{clp(upcoming)}</b>
            </span>
          </p>
        </div>
      </Sheet>

      <Sheet name="pfi-budget" order={1} mirror>
        <div className="v3-pfi-strip">
          <p className="v3-pfi-strip__head">Presupuesto</p>
          <ul className="v3-pfi-rings">
            {budgets.map((budget, index) => (
              <li key={budget.name} className={cn("v3-pfi-ring", budget.share > 100 && "is-over")} style={vars({ "--i": index })}>
                <span className="v3-pfi-ring__dial">
                  <Ring share={budget.share} />
                  <b>{budget.share}%</b>
                </span>
                <span className="v3-pfi-ring__name">{budget.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
    </div>
  );
}
