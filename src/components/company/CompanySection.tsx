import type { CSSProperties, ReactNode } from "react";
import { V3Eyebrow, V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { cn } from "@/lib/utils";

const stagger = (index: number) => ({ "--v3-i": index }) as CSSProperties;

type CompanySectionProps = {
  id: string;
  /** The id of the heading, when the page already links or labels by it. */
  headingId: string;
  title: ReactNode;
  eyebrow?: string;
  lead?: ReactNode;
  /** Beside the heading from 1024px. */
  aside?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** A V3Section whose heading keeps its own id: eyebrow, h2 and lead on the left edge, content below. */
export function CompanySection({ id, headingId, title, eyebrow, lead, aside, className, children }: CompanySectionProps) {
  return (
    <V3Section id={id} labelledBy={headingId} className={className}>
      <header className={cn("v3-section__head", aside && "v3-section__head--split", !children && "!mb-0")}>
        <div className="v3-section__head-main">
          {eyebrow ? (
            <div data-v3-reveal="" className="v3-section__eyebrow">
              <V3Eyebrow label={eyebrow} />
            </div>
          ) : null}
          <div data-v3-reveal="" style={stagger(1)}>
            <V3Heading id={headingId}>{title}</V3Heading>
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
      {children}
    </V3Section>
  );
}
