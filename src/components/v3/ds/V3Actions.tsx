import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

type V3ButtonLinkProps = LinkProps & {
  /** One solid action per view; the others are ghost or a V3TextLink. */
  variant?: "solid" | "ghost";
  size?: "lg" | "md" | "sm";
  arrow?: boolean;
  children: ReactNode;
};

/** A button that navigates inside the site. For the self-onboarding use V3Cta; for an action in place, `<button className="v3-btn">`. */
export function V3ButtonLink({ variant = "solid", size = "md", arrow = true, className, children, ...props }: V3ButtonLinkProps) {
  return (
    <Link className={cn("v3-btn", variant === "ghost" && "v3-btn--ghost", size !== "md" && `v3-btn--${size}`, className)} {...props}>
      {children}
      {arrow ? <ArrowRight aria-hidden="true" className="v3-btn__icon" strokeWidth={2.25} /> : null}
    </Link>
  );
}

/** A quiet action: accent text, arrow and a 44px target. */
export function V3TextLink({ className, children, arrow = true, ...props }: LinkProps & { arrow?: boolean; children: ReactNode }) {
  return (
    <Link className={cn("v3-text-link", className)} {...props}>
      {children}
      {arrow ? <ArrowRight aria-hidden="true" size={16} className="shrink-0" /> : null}
    </Link>
  );
}
