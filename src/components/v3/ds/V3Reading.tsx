import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Long reading: semantic HTML inside, no classes. */
export function V3Prose({ as: Tag = "div", className, ...props }: HTMLAttributes<HTMLElement> & { as?: "div" | "article" | "section" }) {
  return <Tag className={cn("v3-prose", className)} {...props} />;
}

type V3DisclosureProps = {
  summary: ReactNode;
  /** The summary is a heading of the page (a question of a FAQ). */
  heading?: "h3" | "h4";
  open?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

/** A native `<details>`: opens without JavaScript and its text stays in the server HTML. Group them in `.v3-disclosures`. */
export function V3Disclosure({ summary, heading: Heading, open, id, className, children }: V3DisclosureProps) {
  return (
    <details id={id} open={open} className={cn("v3-disclosure", className)}>
      <summary>{Heading ? <Heading>{summary}</Heading> : summary}</summary>
      <div className="v3-disclosure__body">{children}</div>
    </details>
  );
}
