import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const stagger = (index: number) => ({ "--v3-i": index }) as CSSProperties;

type V3EyebrowProps = {
  /** Section numeral, two digits: "01". Omit for an eyebrow without numeral (hero). */
  index?: string;
  label: string;
  className?: string;
};

/** Numeral in the accent + a 24px rule + the label: `01 — Qué resuelve`. */
export function V3Eyebrow({ index, label, className }: V3EyebrowProps) {
  return (
    <p className={cn("v3-eyebrow", className)}>
      {index ? (
        <>
          <span className="v3-eyebrow__num">{index}</span>
          <span aria-hidden="true" className="v3-eyebrow__rule" />
        </>
      ) : null}
      <span>{label}</span>
    </p>
  );
}

type V3HeadingProps = {
  /** Semantic level. One h1 on the page, one h2 per section. Default "h2". */
  as?: "h1" | "h2" | "h3";
  /** Visual size; defaults to the level. "display" is only for the close. */
  size?: "display" | "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  children: ReactNode;
};

/** A headline in the page's scale. Wrap the one accented phrase in `<em className="v3-accent">`. */
export function V3Heading({ as: Tag = "h2", size, id, className, children }: V3HeadingProps) {
  return (
    <Tag id={id} className={cn(`v3-${size ?? Tag}`, className)}>
      {children}
    </Tag>
  );
}

type V3SectionProps = {
  /** Anchor id; also names the heading (`<id>-title`) and the section-view event. */
  id: string;
  /** "ink" (default) or the one light band, "paper". */
  surface?: "ink" | "paper";
  /** Renders the standard header: eyebrow, h2 and lead, revealed in a stagger. Omit to compose your own. */
  title?: ReactNode;
  eyebrow?: { index?: string; label: string };
  lead?: ReactNode;
  /** Content beside the header on wide screens (right column of the same row), e.g. a CTA block. */
  aside?: ReactNode;
  /** Set false to lay out full-bleed children yourself (use `.v3-container` inside). Default true. */
  contained?: boolean;
  /** When the section has no `title`, the id of the element that names it. */
  labelledBy?: string;
  className?: string;
  children?: ReactNode;
};

/**
 * A section of the page: anchor, vertical rhythm, surface and (optionally) the standard header.
 * The left edge is the same in every section because all of them use the same container.
 */
export function V3Section({ id, surface = "ink", title, eyebrow, lead, aside, contained = true, labelledBy, className, children }: V3SectionProps) {
  const titleId = `${id}-title`;
  const header = title ? (
    <header className={cn("v3-section__head", aside ? "v3-section__head--split" : null)}>
      <div className="v3-section__head-main">
        {eyebrow ? (
          <div data-v3-reveal="" style={stagger(0)} className="v3-section__eyebrow">
            <V3Eyebrow index={eyebrow.index} label={eyebrow.label} />
          </div>
        ) : null}
        <div data-v3-reveal="" style={stagger(1)}>
          <V3Heading id={titleId}>{title}</V3Heading>
        </div>
        {lead ? (
          <p data-v3-reveal="" style={stagger(2)} className="v3-lead v3-section__lead">
            {lead}
          </p>
        ) : null}
      </div>
      {aside ? (
        <div data-v3-reveal="" style={stagger(3)} className="v3-section__head-aside">
          {aside}
        </div>
      ) : null}
    </header>
  ) : null;

  return (
    <section id={id} data-v3-section={id} aria-labelledby={title ? titleId : labelledBy} className={cn("v3-section", surface === "paper" && "v3-section--paper", className)}>
      {contained ? (
        <div className="v3-container">
          {header}
          {children}
        </div>
      ) : (
        <>
          {header ? <div className="v3-container">{header}</div> : null}
          {children}
        </>
      )}
    </section>
  );
}
