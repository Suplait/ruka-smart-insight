import "@/styles/v3/base.css";
import "@/styles/v3/system.css";
import figtreeLatin from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
import { useEffect, useRef } from "react";
import { Helmet } from "react-helmet";
import { useLocation } from "react-router-dom";
import { V3Seo } from "@/components/seo/V3Seo";
import { V3Footer, V3Header, V3StickyAction } from "@/components/v3/V3Chrome";
import { V3Clients } from "@/components/v3/sections/V3Clients";
import { V3Close } from "@/components/v3/sections/V3Close";
import { V3Faq } from "@/components/v3/sections/V3Faq";
import { V3Hero } from "@/components/v3/sections/V3Hero";
import { V3Integrations } from "@/components/v3/sections/V3Integrations";
import { V3Plans } from "@/components/v3/sections/V3Plans";
import { V3Platform } from "@/components/v3/sections/V3Platform";
import { V3Security } from "@/components/v3/sections/V3Security";
import { V3Steps } from "@/components/v3/sections/V3Steps";
import { V3Tasks } from "@/components/v3/sections/V3Tasks";
import { V3Backdrop } from "@/components/v3/ui/V3Backdrop";
import { V3IndustryProvider } from "@/components/v3/ui/V3Industry";
import { V3JourneyProvider } from "@/components/v3/ui/V3Journey";
import { V3LogoSprite } from "@/components/v3/ui/V3Logo";
import { useV3Reveal } from "@/components/v3/ui/v3Motion";
import { trackV3 } from "@/utils/v3Onboarding";

/**
 * Landing of the Ruka V3 platform: an ink page where the product is the only lit surface, and every
 * action leads to the self-onboarding. base.css is imported first so section styles can build on it.
 * It is the root of the site: V3Seo carries its indexable head and JSON-LD.
 */
export default function V3() {
  const location = useLocation();
  const tracked = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useV3Reveal(rootRef);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    trackV3("v3_page_view");
  }, []);

  useEffect(() => {
    if (!location.hash) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash]);

  // One observer for the whole page: each section reports its first view.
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
  }, []);

  return (
    <div ref={rootRef} className="v3-root">
      {/* The headline is set in Figtree: fetch it with the document instead of after the stylesheet. */}
      <Helmet>
        <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={figtreeLatin} />
      </Helmet>
      <a href="#v3-main" className="v3-skip">
        Saltar al contenido
      </a>
      <V3LogoSprite />
      <V3Seo />
      <V3Backdrop />
      <V3JourneyProvider>
        <V3IndustryProvider>
        <V3Header />
        <main id="v3-main" tabIndex={-1} className="v3-main">
          <V3Hero />
          <V3Tasks />
          <V3Platform />
          <V3Integrations />
          <V3Clients />
          <V3Plans />
          <V3Security />
          <V3Steps />
          <V3Faq />
          <V3Close />
        </main>
        <V3Footer />
        <V3StickyAction />
        </V3IndustryProvider>
      </V3JourneyProvider>
    </div>
  );
}
