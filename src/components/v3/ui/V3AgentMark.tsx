import { Calculator, Combine, FileDown, Landmark, PackageCheck, Sparkles, TrendingUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { V3Objective } from "@/utils/v3Onboarding";

/** The icon the portal gives each task (objective.rb `icon`). */
// eslint-disable-next-line react-refresh/only-export-components
export const V3_OBJECTIVE_ICONS: Record<V3Objective, LucideIcon> = {
  payments: Landmark,
  reception: PackageCheck,
  prices: TrendingUp,
  supplies: Combine,
  recipes: Calculator,
  purchases: FileDown,
};

export type V3AgentState = "idle" | "working" | "turn" | "ready";

type V3AgentMarkProps = {
  /** Task whose agent this is; picks the icon. */
  objective: V3Objective;
  /** "ai" draws the sparkles of the steps signed by the AI model instead of the task icon. */
  actor?: "agent" | "ai";
  /** Colour of the status pip: idle (grey), working/turn (brand), ready (green). */
  state?: V3AgentState;
  /** 36px (default) or 28px, the size the portal uses in card heads and step lists. */
  size?: "md" | "sm";
  /** "window" on a light product surface (default); "ink" on the dark page. */
  surface?: "window" | "ink";
  className?: string;
};

/** The seal of a task's agent: its icon in a tinted squircle with a status pip. Always decorative. */
export function V3AgentMark({ objective, actor = "agent", state = "idle", size = "md", surface = "window", className }: V3AgentMarkProps) {
  const Icon = actor === "ai" ? Sparkles : V3_OBJECTIVE_ICONS[objective];
  return (
    <span aria-hidden="true" data-state={state} className={cn("v3-agent-mark", size === "sm" && "v3-agent-mark--sm", surface === "ink" && "v3-agent-mark--ink", className)}>
      <Icon strokeWidth={1.75} />
      <i className="v3-agent-mark__pip" />
    </span>
  );
}
