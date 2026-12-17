import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { leadTraceabilityEnabled, queueLeadNavigation, takeLeadNavigations } from "@/utils/leadNavigation";

/** Observe navigation separately from all existing tracking listeners. */
export function LeadAttributionObserver() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    if (!leadTraceabilityEnabled() ||
        /^\/herramientas\/(?:consultar-correo-intercambio-sii|correo-tributario-sii)\/?$/.test(pathname)) return;
    queueLeadNavigation();
    void import("@/utils/leadAttribution").then(
      ({ flushLeadNavigations }) => flushLeadNavigations(),
      () => takeLeadNavigations(),
    );
  }, [pathname, search]);
  return null;
}
