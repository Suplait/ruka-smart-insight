import { Check, RotateCcw, Sparkles } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { V3_EXAMPLE_LABELS, V3_OBJECTIVES } from "@/content/v3/portal";
import { cn } from "@/lib/utils";
import type { V3Objective } from "@/utils/v3Onboarding";
import { V3AgentMark, type V3AgentState } from "./V3AgentMark";
import { useWidthFallback, type V3WidthStep } from "./v3Container";

export type V3TaskPhase = "idle" | "turn" | "done";

type V3TaskCardProps = {
  /** Task of the portal: gives the agent's seal and name, the default lines and the AI prompt of the footer. */
  objective: V3Objective;
  /** "turn" (default): the visitor's move, drawn with the accent hairline. "done": the result. "idle": before the agent worked. */
  phase?: V3TaskPhase;
  /** What the agent already did, after the check. Default: the portal's own (`did`); pass null to hide it. */
  did?: ReactNode | null;
  /** The visitor's move, after «Tu turno». Default: the portal's `tryAction`. Shown only in phase "turn". */
  turn?: ReactNode;
  /** The line under the agent's name outside the visitor's turn. Default: the portal's `ready`. */
  status?: ReactNode;
  /** Draws the repeat button and runs on click. */
  onReplay?: () => void;
  replayLabel?: string;
  /** A still picture of the card (inside a replica of a portal screen): the repeat control is drawn, not operable. */
  still?: boolean;
  /** "ink" when the card sits alone on the dark page: it takes the deep shadow of a window. Default "window". */
  surface?: "window" | "ink";
  className?: string;
  /** The scene: rows, figure, controls. Style it with the `.v3-so-*` scene atoms. */
  children: ReactNode;
};

const CARD_WIDTHS: readonly V3WidthStep[] = [[440, "v3-so-art--narrow"]];
const MARK_STATE: Record<V3TaskPhase, V3AgentState> = { idle: "idle", turn: "turn", done: "ready" };

/**
 * The task card of the portal (`so-art`) in its light theme: head with the agent's seal, what it did and whose
 * turn it is; the scene; and the «Pregúntale a la IA» footer. One implementation for tasks and steps.
 */
export function V3TaskCard({ objective, phase = "turn", did, turn, status, onReplay, replayLabel = "Repetir el ejemplo", still = false, surface = "window", className, children }: V3TaskCardProps) {
  const task = V3_OBJECTIVES[objective];
  const done = did === undefined ? task.did : did;
  const ref = useRef<HTMLElement>(null);
  const fallback = useWidthFallback(ref, CARD_WIDTHS);
  return (
    <article ref={ref} data-phase={phase} aria-label={`${task.label} · ${V3_EXAMPLE_LABELS.data.toLowerCase()}`} className={cn("v3-so-art", surface === "ink" && "v3-so-art--ink", fallback, className)}>
      <header className="v3-so-art__head">
        <V3AgentMark objective={objective} size="sm" state={MARK_STATE[phase]} />
        <div className="v3-so-agent">
          <span className="v3-so-agent__name">
            {task.agent}
            {done && phase !== "idle" ? (
              <span className="v3-so-agent__did">
                <Check aria-hidden="true" strokeWidth={2.4} />
                {done}
              </span>
            ) : null}
          </span>
          <span className="v3-so-agent__line">
            {phase === "turn" ? (
              <>
                <span className="v3-turn">{V3_EXAMPLE_LABELS.turn}</span>
                <strong>{turn ?? task.tryAction}</strong>
              </>
            ) : (
              <span>{status ?? task.ready}</span>
            )}
          </span>
        </div>
        <span className="v3-so-art__meta">{V3_EXAMPLE_LABELS.data}</span>
        {onReplay && !still ? (
          <button type="button" className="v3-so-replay" onClick={onReplay} aria-label={replayLabel} title={replayLabel}>
            <RotateCcw aria-hidden="true" />
          </button>
        ) : still ? (
          <span aria-hidden="true" className="v3-so-replay">
            <RotateCcw />
          </span>
        ) : null}
      </header>
      <div className="v3-so-scene">{children}</div>
      <footer className="v3-so-art__foot">
        <p className="v3-so-ai">
          <Sparkles aria-hidden="true" />
          <span>
            <span className="v3-so-ai__label">{V3_EXAMPLE_LABELS.askAi}</span>
            <span className="v3-so-ai__text">«{task.aiPrompt}»</span>
          </span>
        </p>
      </footer>
    </article>
  );
}
