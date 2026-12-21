import { Check, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { V3_EXAMPLE_LABELS, V3_OBJECTIVES } from "@/content/v3/portal";
import { cn } from "@/lib/utils";
import type { V3Objective } from "@/utils/v3Onboarding";
import { V3AgentMark, type V3AgentState } from "./V3AgentMark";

type V3NarrationProps = {
  /** Task whose agent narrates; gives the seal and the agent's name. Default "payments". */
  objective?: V3Objective;
  /** What the agent already did, without the check: «Juntó 5 facturas por pagar». */
  did?: ReactNode;
  /** The visitor's next action; shown after the «Tu turno» pill. */
  turn?: ReactNode;
  /** A plain closing line instead of a turn: «Pagas tú, en tu banco.» */
  status?: ReactNode;
  /** Pip of the seal. Defaults to "turn" when there is a turn, otherwise "ready". */
  state?: V3AgentState;
  /** Right side. Default «Negocio de ejemplo · Nada se guarda» (phones keep the first half). Pass null to hide it. */
  note?: ReactNode;
  /** Shows the repeat button and runs on click. */
  onReplay?: () => void;
  replayLabel?: string;
  className?: string;
};

/**
 * The bar above a product window, on the ink: who is working, what it did, and what the visitor does next.
 * Agents are named only here and in the portal's task cards; nothing inside the app is called «Agente».
 */
export function V3Narration({ objective = "payments", did, turn, status, state, note, onReplay, replayLabel = "Repetir el ejemplo", className }: V3NarrationProps) {
  const agent = V3_OBJECTIVES[objective].agent;
  const pip = state ?? (turn ? "turn" : "ready");
  const label =
    note === null
      ? null
      : (note ?? (
          <>
            {V3_EXAMPLE_LABELS.business}
            <span className="v3-narration__note-long"> · {V3_EXAMPLE_LABELS.nothingSaved}</span>
          </>
        ));
  return (
    <div className={cn("v3-narration", turn || status ? "v3-narration--next" : null, className)}>
      <span className="v3-narration__agent">
        <V3AgentMark objective={objective} state={pip} size="sm" surface="ink" />
        {agent}
      </span>
      <span className="v3-narration__story">
        {did ? (
          <span className="v3-narration__did">
            <Check aria-hidden="true" strokeWidth={2.4} />
            {did}
          </span>
        ) : null}
        {turn ? (
          <span className="v3-narration__turn">
            <span className="v3-turn">{V3_EXAMPLE_LABELS.turn}</span>
            <span>{turn}</span>
          </span>
        ) : null}
        {status ? <span className="v3-narration__status">{status}</span> : null}
      </span>
      {label === null && !onReplay ? null : (
        <span className="v3-narration__aside">
          {label ? <span className="v3-narration__note">{label}</span> : null}
          {onReplay ? (
            <button type="button" className="v3-narration__replay" onClick={onReplay} aria-label={replayLabel} title={replayLabel}>
              <RotateCcw aria-hidden="true" />
            </button>
          ) : null}
        </span>
      )}
    </div>
  );
}
