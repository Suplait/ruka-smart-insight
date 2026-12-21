import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { isOnboardingDebugEnabledFromSearch } from "@/utils/onboardingDebug";
import { pushToDataLayer } from "@/utils/dataLayer";
import { isOneDebugEnabled } from "@/utils/oneDebug";

const WHATSAPP_NUMBER = "56932595791";
const WHATSAPP_MESSAGE = "Hola! Quisiera saber más de Ruka.ai y cómo podría ayudarnos con nuestros procesos.";
const ONE_WHATSAPP_MESSAGE = "Hola! Llegué desde Ruka One y quería hacerles una consulta.";

/** Ruka One keeps its own look; the rest of the site speaks the V3 design system. */
const ONE_SURFACE = "border-[#dce3f2] bg-white text-[#202231] shadow-[0_14px_38px_rgba(23,24,39,0.16)] hover:border-[#b9c1d2] hover:shadow-[0_16px_42px_rgba(23,24,39,0.2)]";
// Literal colors: /webinar has no v3 tokens. It steps aside while the phone menu is open.
const INK_SURFACE = "border-[rgb(173_186_255/0.22)] bg-[#0c1120] text-[#f2f4fb] shadow-[0_14px_38px_rgb(3_6_20/0.6)] hover:border-[#a9b8ff] ring-offset-[#070a13] [html:has(.v3-header[data-menu=open])_&]:hidden";

const exactMarketingRoutes = new Set([
  "/about",
  "/register",
  "/webinar",
  "/one",
]);

// The product and industry pages speak the landing's language: their «Conversemos» lives in the page itself.
const acquisitionRoutes = new Set(["/register"]);

function normalizePathname(pathname: string) {
  if (pathname === "/") return pathname;
  return pathname.replace(/\/+$/, "").toLowerCase();
}

export function MarketingWhatsAppButton() {
  const location = useLocation();
  const pathname = normalizePathname(location.pathname);
  const isOneLanding = pathname === "/one";
  const isMarketingRoute = exactMarketingRoutes.has(pathname);
  const isAcquisitionRoute = acquisitionRoutes.has(pathname);
  const isDebug = isOnboardingDebugEnabledFromSearch(location.search) || isOneDebugEnabled(location.search);
  const [oneButtonVisible, setOneButtonVisible] = useState(false);

  useEffect(() => {
    if (!isOneLanding) {
      setOneButtonVisible(true);
      return;
    }

    setOneButtonVisible(false);
    const heroActions = document.getElementById("one-hero-actions");
    if (!heroActions) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOneButtonVisible(!entry.isIntersecting),
      { threshold: 0.18 },
    );
    observer.observe(heroActions);
    return () => observer.disconnect();
  }, [isOneLanding]);

  if (!isMarketingRoute || isDebug || (isOneLanding && !oneButtonVisible)) return null;

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(isOneLanding ? ONE_WHATSAPP_MESSAGE : WHATSAPP_MESSAGE)}`;

  const handleClick = () => {
    pushToDataLayer("whatsapp_marketing_click", {
      page_path: location.pathname,
      placement: "floating",
    });
  };

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hablar con Ruka por WhatsApp"
      onClick={handleClick}
      className={`fixed right-5 z-40 flex h-[52px] w-[52px] items-center justify-center rounded-full border text-sm font-semibold outline-none transition-[border-color,box-shadow,transform] animate-whatsapp-in motion-safe:hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:w-auto sm:gap-2.5 sm:px-4 ${isOneLanding ? ONE_SURFACE : INK_SURFACE} ${
        isAcquisitionRoute ? "bottom-[6.5rem] lg:bottom-5 lg:right-5 lg:w-[52px] lg:gap-0 lg:px-0" : "bottom-5 sm:bottom-8 sm:right-8"
      }`}
    >
      <img
        src="/lovable-uploads/950f4b99-40ab-40a3-a017-7375458df29d.png"
        alt=""
        aria-hidden="true"
        width={28}
        height={28}
        className="h-7 w-7 shrink-0"
      />
      <span className={isAcquisitionRoute ? "hidden sm:inline lg:hidden" : "hidden sm:inline"}>{isOneLanding ? "Escríbenos" : "Conversemos"}</span>
    </a>
  );
}
