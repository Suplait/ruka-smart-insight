import "@/styles/v3/base.css";
import "@/styles/v3/marketing.css";
import "@/styles/v3/system.css";
import figtreeLatin from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
import { useEffect, useRef, type ReactNode } from "react";
import { Helmet } from "react-helmet";
import { useLocation } from "react-router-dom";
import { V3Footer, V3Header, V3StickyAction, type V3PageAction, type V3PageLink } from "@/components/v3/V3Chrome";
import { V3Backdrop } from "@/components/v3/ui/V3Backdrop";
import { V3IndustryProvider } from "@/components/v3/ui/V3Industry";
import { V3JourneyProvider } from "@/components/v3/ui/V3Journey";
import { V3LogoSprite } from "@/components/v3/ui/V3Logo";
import { useV3Reveal } from "@/components/v3/ui/v3Motion";
import type { V3Industry } from "@/content/v3/industries";
import { trackV3, type V3Objective } from "@/utils/v3Onboarding";

type V3PageShellProps = {
  /** The page's own head (title, canonical, JSON-LD). */
  seo: ReactNode;
  /** Anchors of «En esta página» in the header. Without them the header leaves the list out. */
  pageLinks?: readonly V3PageLink[];
  /** Fixes the example business of every scene (industry pages). */
  industry?: V3Industry;
  /** The task the close and the fixed bar open in the self-onboarding. */
  objective?: V3Objective;
  /** "access" when the page already showed its example: the actions open the account step of the portal. */
  door?: "access";
  /** Names the page in the portal's attribution when the visit brings no campaign, also from the header, the fixed bar and the footer. */
  campaign?: string;
  /** The header's action, when this page asks for something other than «Empezar gratis». */
  action?: V3PageAction;
  /** Show the fixed conversion action on mobile. */
  stickyAction?: boolean;
  children: ReactNode;
};

/** Ids with accents arrive percent-encoded; a malformed hash is used as it came. */
function hashId(hash: string) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return hash.slice(1);
  }
}

/**
 * The frame every page of the site in the landing's language shares: the ink room, the header and footer of the
 * landing, the fixed action of phones and the same funnel events. Text stays in the server HTML; motion and
 * tracking start in the browser.
 */
export function V3PageShell({ seo, pageLinks = [], industry, objective, door, campaign, action, stickyAction = true, children }: V3PageShellProps) {
  const location = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);
  const tracked = useRef("");
  useV3Reveal(rootRef);

  useEffect(() => {
    if (tracked.current === location.pathname) return;
    tracked.current = location.pathname;
    trackV3("v3_page_view");
  }, [location.pathname]);

  useEffect(() => {
    if (!location.hash) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(hashId(location.hash))?.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash]);

  // One observer for the page: each section reports its first view.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const section = entry.target.getAttribute("data-v3-section");
          if (section) trackV3("v3_section_view", { section });
        }
      },
      { rootMargin: "-35% 0px -35% 0px" },
    );
    root.querySelectorAll("[data-v3-section]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <div ref={rootRef} className="v3-root v3-mkt">
      <Helmet>
        <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={figtreeLatin} />
      </Helmet>
      <a href="#v3-main" className="v3-skip">
        Saltar al contenido
      </a>
      <V3LogoSprite />
      {seo}
      <V3Backdrop />
      <V3JourneyProvider initialObjective={objective} door={door} campaign={campaign}>
        <V3IndustryProvider industry={industry}>
          <V3Header pageLinks={pageLinks} action={action} />
          <main id="v3-main" tabIndex={-1} className="v3-main">
            {children}
          </main>
          <V3Footer />
          {stickyAction && <V3StickyAction />}
        </V3IndustryProvider>
      </V3JourneyProvider>
    </div>
  );
}
