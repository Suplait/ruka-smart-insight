import type { CSSProperties } from "react";
import { customerLogos } from "@/content/customerLogos";
import { cn } from "@/lib/utils";

type CustomerLogo = (typeof customerLogos)[number];
export type V3ClientName = CustomerLogo["name"];

/**
 * Published logos that do not survive being drawn in one ink: illustrated badges whose artwork fills a disc or a
 * blob, so the filter turns them into a plain shape. The single list for the whole page.
 */
const NOT_ONE_INK: readonly V3ClientName[] = ["Tom Bar", "Cervecería Kross", "Tus Mascotas"];

/** The five of the hero strip: wordmarks that read at 20px. */
// eslint-disable-next-line react-refresh/only-export-components
export const V3_CLIENT_STRIP: readonly V3ClientName[] = ["Rocoto", "Street Wrap", "MIT", "Delivery Gourmet", "La Virgen"];

/** A wide wordmark and a square emblem of the same height do not weigh the same: even them out by their proportion. */
const REFERENCE_RATIO = 3.2;
const opticalScale = (logo: CustomerLogo) => Math.min(1.5, Math.max(0.72, Math.pow(logo.width / logo.height / REFERENCE_RATIO, -0.4)));

type V3ClientLogosProps = {
  /** Which clients, in this order. Default: every published logo that survives one ink. */
  names?: readonly V3ClientName[];
  /** Keep only the first `limit`. */
  limit?: number;
  /** "md" (28px, the wall of the clients band) or "sm" (20px, the strip of the hero). */
  size?: "md" | "sm";
  /** Above the fold (hero): load with the page instead of lazily. */
  eager?: boolean;
  /** Accessible name of the list. */
  label?: string;
  className?: string;
};

/**
 * Real clients already published on this site (src/content/customerLogos.ts), drawn in one ink: light on the
 * dark page, dark on the paper band. Static: no marquee.
 */
export function V3ClientLogos({ names, limit, size = "md", eager = false, label = "Empresas que operan con Ruka", className }: V3ClientLogosProps) {
  const pool = customerLogos.filter((logo) => !NOT_ONE_INK.includes(logo.name));
  const picked = names ? names.flatMap((name) => pool.filter((logo) => logo.name === name)) : pool;
  const logos = limit === undefined ? picked : picked.slice(0, limit);
  return (
    <ul aria-label={label} className={cn("v3-logos", size === "sm" && "v3-logos--sm", className)}>
      {logos.map((logo) => (
        <li key={logo.name}>
          <img
            src={logo.image}
            alt={logo.name}
            width={logo.width}
            height={logo.height}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            style={{ "--v3-logo-k": opticalScale(logo).toFixed(2) } as CSSProperties}
          />
        </li>
      ))}
    </ul>
  );
}
