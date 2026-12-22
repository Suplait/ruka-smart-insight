import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export type V3TrailItem = { label: string; to: string };

/** Breadcrumb in the page: the parents as links, then the page itself. */
export function V3Trail({ parents = [], current, className }: { parents?: readonly V3TrailItem[]; current: string; className?: string }) {
  return (
    <nav aria-label="Ruta" className={cn("v3-mkt-trail", className)}>
      <ol>
        {parents.map((parent) => (
          <li key={parent.to}>
            <Link to={parent.to} className="v3-mkt-trail__link">
              {parent.label}
            </Link>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}

type V3PageHeadProps = {
  /** The H1. Wrap the one accented phrase in `<em className="v3-accent">`. */
  title: ReactNode;
  lead?: ReactNode;
  /** One short line over the H1. Not needed when the trail already names the page. */
  eyebrow?: ReactNode;
  /** Usually a V3Trail. */
  trail?: ReactNode;
  actions?: ReactNode;
  /** Beside the copy from 1024px: a panel, a figure, a photograph. */
  aside?: ReactNode;
  /** "compact" keeps the tool or the search in the first screen. */
  size?: "default" | "compact";
  className?: string;
  children?: ReactNode;
};

/** The opening of every content page. Lives inside `.v3-page > .v3-container`. */
export function V3PageHead({ title, lead, eyebrow, trail, actions, aside, size = "default", className, children }: V3PageHeadProps) {
  const compact = size === "compact";
  return (
    <header className={cn("v3-page-head", compact && "v3-page-head--compact", aside && "v3-page-head--split", className)}>
      <div className="v3-page-head__copy">
        {trail}
        {eyebrow ? <p className="v3-page-head__eyebrow">{eyebrow}</p> : null}
        <h1 className={cn(compact ? "v3-h2" : "v3-h1", "v3-page-head__title")}>{title}</h1>
        {lead ? <p className={cn(compact ? "v3-body" : "v3-lead", "v3-page-head__lead")}>{lead}</p> : null}
        {actions ? <div className="v3-page-head__actions">{actions}</div> : null}
        {children}
      </div>
      {aside ? <div className="v3-page-head__aside">{aside}</div> : null}
    </header>
  );
}
