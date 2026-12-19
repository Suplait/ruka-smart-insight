import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type V3ChipTone = "warn" | "ok" | "danger" | "primary" | "neutral";

type V3ChipProps = {
  /** warn «Por pagar» · danger «Vencida» · ok «Pagada», «Registrado» · primary · neutral «Pendiente». */
  tone?: V3ChipTone;
  /** The 6px status dot of the app's chips. Default true. */
  dot?: boolean;
  children: ReactNode;
  className?: string;
};

/** Status pill of the app (12/600, 3×8), only for use inside product windows. */
export function V3Chip({ tone = "neutral", dot = true, children, className }: V3ChipProps) {
  return (
    <span className={cn("v3-chip", tone !== "neutral" && `v3-chip--${tone}`, className)}>
      {dot ? <span aria-hidden="true" className="v3-chip__dot" /> : null}
      {children}
    </span>
  );
}
