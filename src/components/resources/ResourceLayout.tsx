import type { ReactNode } from "react";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import type { V3PageLink } from "@/components/v3/V3Chrome";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import type { ToolFaq } from "@/content/toolGuides";
import { ToolNavigation } from "./ToolNavigation";

/** A quiet action of a resource: accent text on a 44px target. New code uses V3TextLink. */
export const resourceLinkClass = "v3-text-link";

export function ResourceLayout({
  path,
  title,
  description,
  eyebrow,
  heading,
  children,
  lead,
  faqs,
  compact = false,
  catalog = false,
  showContact = true,
  primaryEntity,
  backLink = { path: "/recursos", label: "Recursos" },
  pageLinks,
  aside,
}: {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  children: ReactNode;
  lead?: string;
  faqs?: readonly ToolFaq[];
  compact?: boolean;
  catalog?: boolean;
  showContact?: boolean;
  primaryEntity?: Record<string, unknown> & { "@id": string };
  /** The parent page, in the trail over the title. */
  backLink?: { path: string; label: string };
  /** Anchors of «En esta página» in the header. */
  pageLinks?: readonly V3PageLink[];
  /** Beside the title from 1024px. */
  aside?: ReactNode;
}) {
  return (
    <V3PageShell
      stickyAction={false}
      pageLinks={pageLinks}
      seo={
        <MarketingSeo
          path={path}
          title={title}
          description={description}
          name={heading}
          faqs={faqs}
          primaryEntity={
            primaryEntity ??
            (compact
              ? {
                  "@type": "WebApplication",
                  "@id": `https://www.ruka.ai${path}#tool`,
                  name: eyebrow,
                  url: `https://www.ruka.ai${path}`,
                  description,
                  applicationCategory: "BusinessApplication",
                  operatingSystem: "Web",
                  browserRequirements:
                    "Requiere JavaScript y un navegador moderno.",
                  inLanguage: "es-CL",
                  isAccessibleForFree: true,
                  offers: { "@type": "Offer", price: "0", priceCurrency: "CLP" },
                  publisher: { "@id": "https://www.ruka.ai/#organization" },
                }
              : undefined)
          }
        />
      }
    >
      <div id="contenido" className="v3-page">
        <div className="v3-container">
          <V3PageHead
            size={compact || catalog ? "compact" : "default"}
            trail={
              <V3Trail
                parents={path === "/recursos" ? [{ label: "Ruka", to: "/" }] : [{ label: "Ruka", to: "/" }, { label: backLink.label, to: backLink.path }]}
                current={eyebrow}
              />
            }
            title={heading}
            lead={lead ?? description}
            aside={aside}
          />
          {compact && <ToolNavigation path={path} />}
          {children}
          {showContact && <ResourceNextStep path={path} />}
        </div>
      </div>
    </V3PageShell>
  );
}
