import { useEffect, useState } from "react";
import { getStoredUTMParams } from "@/utils/utmTracker";

/**
 * Self-onboarding of Ruka V3. The portal only shows "Continuar con Google" on this host,
 * so every action on the landing points here (override with VITE_SELFONBOARDING_URL).
 */
const PORTAL_URL: string = import.meta.env.VITE_SELFONBOARDING_URL ?? "https://app.rukafactura.cl/selfonboarding";

export type V3Objective = "payments" | "reception" | "prices" | "supplies" | "recipes" | "purchases";

type PortalTarget = {
  /** Opens the task page with its interactive example. */
  objective?: V3Objective;
  /** "resume" for returning users, "talk" for the sales calendar. */
  door?: "resume" | "talk";
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid", "fbclid", "msclkid"] as const;
/** The portal drops attribution values outside this alphabet. */
const SAFE_VALUE = /^[A-Za-z0-9_.~-]{1,100}$/;

function basePortalUrl({ objective, door }: PortalTarget) {
  if (door === "resume") return `${PORTAL_URL}/resume`;
  const url = new URL(PORTAL_URL);
  if (door === "talk") {
    url.searchParams.set("stage", "welcome");
    url.hash = "conversemos";
  } else if (objective) {
    url.searchParams.set("stage", "explore");
    url.searchParams.set("objective", objective);
  }
  return url.toString();
}

/**
 * Carries campaign attribution into the portal: the URL of this visit first, stored UTMs second.
 * Returning users ("resume") get a clean link.
 */
export function buildPortalUrl(target: PortalTarget, search = "", stored: Record<string, string | null | undefined> = {}) {
  const base = basePortalUrl(target);
  if (target.door === "resume") return base;
  const url = new URL(base);
  const current = new URLSearchParams(search);

  for (const key of UTM_KEYS) {
    const value = current.get(key) ?? stored[key];
    if (value && SAFE_VALUE.test(value)) url.searchParams.set(key, value);
  }
  // The portal keeps only the first click id it finds.
  const clickId = CLICK_ID_KEYS.find((key) => current.get(key));
  const clickValue = clickId ? current.get(clickId) : null;
  if (clickId && clickValue && SAFE_VALUE.test(clickValue)) url.searchParams.set(clickId, clickValue);
  return url.toString();
}

/** Stable on the server and first paint; attribution is added once the browser is known. */
export function usePortalHref(target: PortalTarget = {}) {
  const { objective, door } = target;
  const [href, setHref] = useState(() => basePortalUrl({ objective, door }));
  useEffect(() => {
    setHref(buildPortalUrl({ objective, door }, window.location.search, getStoredUTMParams() as Record<string, string | null | undefined>));
  }, [objective, door]);
  return href;
}

/** Version of the landing that sent the event; bump it when the page changes enough to compare funnels. */
export const V3_LANDING_VERSION = "v3.3";

/** Every event of /v3 with the detail it carries. */
export type V3EventDetail = {
  v3_page_view: Record<string, never>;
  v3_section_view: { section: string };
  v3_hero_select: Record<string, never>;
  v3_hero_generate: Record<string, never>;
  /** Sent only when the task changes. */
  v3_task_select: { objective: V3Objective };
  /** Sent once per demo. */
  v3_demo_interact: { demo: string };
  v3_step_view: { step: string };
  v3_faq_open: { question: string };
  v3_cta_click: { cta_location: string; cta_target: "selfonboarding" | "conversemos" | "resume"; objective?: V3Objective };
};

export type V3Event = keyof V3EventDetail;

type V3TrackArgs<E extends V3Event> = V3EventDetail[E] extends Record<string, never> ? [detail?: V3EventDetail[E]] : [detail: V3EventDetail[E]];

/** Pushes straight to the dataLayer, in the shape of the site's other events (utils/dataLayer.ts) and without logging. */
export function trackV3<E extends V3Event>(event: E, ...[detail]: V3TrackArgs<E>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({
    event,
    funnel: "ruka_v3_selfonboarding",
    landing_version: V3_LANDING_VERSION,
    page_path: window.location.pathname,
    ...(detail ?? {}),
    timestamp: new Date().toISOString(),
  });
}
