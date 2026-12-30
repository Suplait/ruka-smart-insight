import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { V3_CTA, V3_OFFER, V3_OFFER_AFTER } from "@/content/v3/portal";
import { cn } from "@/lib/utils";
import { trackV3, trackV3Exit, usePortalHref, type V3Objective } from "@/utils/v3Onboarding";
import { useV3Journey } from "./V3Journey";

/** A fixed task, or "active" to follow the task the visitor is looking at (V3Journey). */
export type V3CtaObjective = V3Objective | "active";

type V3CtaProps = {
  /** Where on the page the action lives; sent as `cta_location` with the click. */
  location: string;
  /** lg 56px (hero, close) · md 48px (default) · sm 40px (header). */
  size?: "lg" | "md" | "sm";
  /** Opens the portal on that task's example. Omit for step 1. */
  objective?: V3CtaObjective;
  /** Names this block in the portal's attribution when the visit brings no campaign of its own. */
  campaign?: string;
  /** "solid" is the one primary action; "ghost" only where a solid one is already in view. */
  variant?: "solid" | "ghost";
  /** Full width of its container. */
  block?: boolean;
  /**
   * In-flow actions are marked `data-v3-cta` so the fixed bar of phones hides while one is on screen.
   * Pass false for persistent chrome (header, fixed bar).
   */
  inline?: boolean;
  className?: string;
};

/**
 * The primary action of the page: a solid brand button with an arrow that starts the self-onboarding.
 * Its label is always «Empezar gratis».
 */
export function V3Cta({ location, size = "md", objective, campaign, variant = "solid", block = false, inline = true, className }: V3CtaProps) {
  const journey = useV3Journey();
  // A page that goes straight to the account sends its task from every action, also from the footer.
  const target = objective === "active" || (!objective && journey.door) ? journey.objective : objective;
  const href = usePortalHref({ objective: target, campaign: campaign ?? journey.campaign, term: journey.term, door: journey.door });
  return (
    <a
      href={href}
      data-v3-cta={inline ? "" : undefined}
      className={cn("v3-btn", size !== "md" && `v3-btn--${size}`, variant === "ghost" && "v3-btn--ghost", block && "v3-btn--block", className)}
      onClick={(click) => trackV3Exit(click, "v3_cta_click", { cta_location: location, cta_target: "selfonboarding", ...(target ? { objective: target } : {}) })}
    >
      {V3_CTA}
      <ArrowRight aria-hidden="true" className="v3-btn__icon" strokeWidth={2.25} />
    </a>
  );
}

type V3DoorLinkProps = {
  location: string;
  children: ReactNode;
  /** "link" (text with a drawn underline, default), "ghost" (secondary button) or "plain" (only your className). */
  variant?: "link" | "ghost" | "plain";
  className?: string;
};

const DOOR_CLASS = { link: "v3-link", ghost: "v3-btn v3-btn--ghost", plain: "" } as const;

/** «Conversemos»: the sales calendar inside the same portal. */
export function V3TalkLink({ location, children, variant = "link", className }: V3DoorLinkProps) {
  const href = usePortalHref({ door: "talk" });
  return (
    <a
      href={href}
      className={cn(DOOR_CLASS[variant], className)}
      onClick={(click) => trackV3Exit(click, "v3_cta_click", { cta_location: location, cta_target: "conversemos" })}
    >
      {children}
    </a>
  );
}

/** «Entrar a Ruka»: the door of people who already have an account. */
export function V3ResumeLink({ location, children, variant = "link", className }: V3DoorLinkProps) {
  const href = usePortalHref({ door: "resume" });
  return (
    <a
      href={href}
      className={cn(DOOR_CLASS[variant], className)}
      onClick={(click) => trackV3Exit(click, "v3_cta_click", { cta_location: location, cta_target: "resume" })}
    >
      {children}
    </a>
  );
}

type V3OfferProps = {
  /** Adds the starting price: «Después, desde $99.990 + IVA al mes según tus facturas.» */
  long?: boolean;
  /** With `long`: the starting price shows from 768px up and phones read the short offer. */
  responsive?: boolean;
  className?: string;
};

/** The offer, always in the portal's words. Works on the ink, on paper and inside product windows. */
export function V3Offer({ long = false, responsive = false, className }: V3OfferProps) {
  return (
    <p className={cn("v3-offer", long && responsive && "v3-offer--wide", className)}>
      <strong>{V3_OFFER}</strong>
      {long ? <span className="v3-offer__after"> {V3_OFFER_AFTER}</span> : null}
    </p>
  );
}

type V3CtaBlockProps = {
  location: string;
  size?: "lg" | "md" | "sm";
  objective?: V3CtaObjective;
  campaign?: string;
  /** "short" «7 días gratis. Sin tarjeta.» (default) · "long" adds the starting price · "responsive" long from 768px, short on phones · "none". */
  offer?: "short" | "long" | "responsive" | "none";
  /** One extra line under the action («La clave se pide recién en el último paso.»). */
  note?: ReactNode;
  /** "stack": offer under the button (default). "row": offer beside it. */
  layout?: "stack" | "row";
  align?: "start" | "center";
  /** On phones the button takes the whole row. Default true. */
  stretch?: boolean;
  /** Extra content after the offer, e.g. a V3TalkLink. */
  children?: ReactNode;
  className?: string;
};

/**
 * The action with its offer: used in hero, tasks, plans, security, steps and close.
 * It reads the surface it sits on (ink, paper band or a product window), so it can live inside a window too.
 */
export function V3CtaBlock({ location, size = "md", objective, campaign, offer = "short", note, layout = "stack", align = "start", stretch = true, children, className }: V3CtaBlockProps) {
  const action = <V3Cta location={location} size={size} objective={objective} campaign={campaign} />;
  const line = offer === "none" ? null : <V3Offer long={offer !== "short"} responsive={offer === "responsive"} />;
  return (
    <div className={cn("v3-cta-block", align === "center" && "v3-cta-block--center", stretch && "v3-cta-block--stretch", className)}>
      {layout === "row" ? (
        <div className="v3-cta-block__row">
          {action}
          {line}
        </div>
      ) : (
        <>
          {action}
          {line}
        </>
      )}
      {note ? <p className="v3-cta-block__note">{note}</p> : null}
      {children}
    </div>
  );
}
