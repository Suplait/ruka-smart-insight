import { Check } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Typed CSS custom properties of the scenes: `--d` staggers a sheet, `--r` a row inside it. */
// eslint-disable-next-line react-refresh/only-export-components
export const vars = (values: Record<`--${string}`, number>) => values as CSSProperties;

type SheetProps = {
  /** Geometry hook: `.v3-tasks-sheet--<name>` places the sheet on the canvas. */
  name: string;
  /** Position in the entrance of the scene: 0 arrives first. */
  order?: number;
  /** The sheet that touches the floor carries the reflection. */
  mirror?: boolean;
  children: ReactNode;
};

/** A sheet of paper with real thickness, floating in the scene. Everything the product shows lives on one. */
export function Sheet({ name, order = 0, mirror = false, children }: SheetProps) {
  return (
    <div className={`v3-tasks-sheet v3-tasks-sheet--${name}`} style={vars({ "--d": order })}>
      {mirror ? <span className="v3-tasks-sheet__mirror" /> : null}
      <div className="v3-tasks-sheet__paper">{children}</div>
    </div>
  );
}

type ChipProps = { tone?: "neutral" | "warn" | "danger" | "ok"; dot?: boolean; children: ReactNode };

/** Status chip of the app, sized in the unit of the scene. */
export function Chip({ tone = "neutral", dot = true, children }: ChipProps) {
  return (
    <span className={cn("v3-tasks-chip", tone !== "neutral" && `v3-tasks-chip--${tone}`)}>
      {dot ? <i /> : null}
      {children}
    </span>
  );
}

export function Checkbox({ checked }: { checked: boolean }) {
  return <span className={cn("v3-tasks-check", checked && "is-checked")}>{checked ? <Check strokeWidth={3.5} /> : null}</span>;
}

