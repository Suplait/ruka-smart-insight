import type { HTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export type V3Tone = "info" | "ok" | "warn" | "danger";

type V3CardProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "aside" | "li";
  /** default: content · panel: a working surface · sunk: an inset · dashed: a limit or something pending. */
  variant?: "default" | "panel" | "sunk" | "dashed";
  /** The children draw their own padding. */
  flush?: boolean;
};

/** The one container of the system: hairline, 20px corners, a breath of light. Never nest two of the same variant. */
export function V3Card({ as: Tag = "div", variant = "default", flush = false, className, ...props }: V3CardProps) {
  return <Tag className={cn("v3-card", variant !== "default" && `v3-card--${variant}`, flush && "v3-card--flush", className)} {...props} />;
}

/** A card that is, whole, one link. */
export function V3CardLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  return (
    <Link to={to} className={cn("v3-card v3-card--link", className)}>
      {children}
    </Link>
  );
}

/** A note beside the reading: what to know, what went well, what to check, what failed. */
export function V3Callout({ tone = "info", title, className, children, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { tone?: V3Tone; title?: ReactNode }) {
  return (
    <div data-tone={tone} className={cn("v3-callout", className)} {...props}>
      {title ? <p className="v3-callout__title">{title}</p> : null}
      {children}
    </div>
  );
}

/** A short state or category. The tone always comes with its word: color never speaks alone. */
export function V3Badge({ tone = "info", className, children }: { tone?: V3Tone | "neutral"; className?: string; children: ReactNode }) {
  return (
    <span data-tone={tone} className={cn("v3-badge", className)}>
      {children}
    </span>
  );
}
