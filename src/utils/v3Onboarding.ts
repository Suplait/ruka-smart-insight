import { useEffect, useState, type MouseEvent } from "react";
import { getStoredUTMParams } from "@/utils/utmTracker";

/**
 * Self-onboarding of Ruka V3: every «Empezar gratis» of the landing points here
 * (override with VITE_SELFONBOARDING_URL). It is the portal page itself, not the host root: the root answers
 * with a redirect that drops the query string, and with it stage, objective and the campaign attribution.
 */
export const V3_PORTAL_URL: string = import.meta.env.VITE_SELFONBOARDING_URL ?? "https://onboarding.ruka.ai/selfonboarding";

/**
 * Sign-in of people who already have an account («Entrar a Ruka»). It must be live before this landing
 * replaces the root (override with VITE_LOGIN_URL).
 */
export const V3_LOGIN_URL: string = import.meta.env.VITE_LOGIN_URL ?? "https://ingresa.ruka.ai";

const PORTAL_URL = V3_PORTAL_URL;

export type V3Objective = "payments" | "reception" | "prices" | "supplies" | "recipes" | "purchases";

type PortalTarget = {
  /** Opens the task page with its interactive example. */
  objective?: V3Objective;
  /** "resume" for people with an account (the sign-in), "talk" for the sales calendar. */
  door?: "resume" | "talk" | "access";
  /** Names the block that made the invitation. Sent as utm_campaign only when the visit brings no campaign of its own. */
  campaign?: string;
  /** What the visitor answered on the page. Travels as utm_term next to the campaign and never replaces its origin. */
  term?: string;
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid", "fbclid", "msclkid", "ttclid"] as const;
const ATTRIBUTION_KEYS = [...UTM_KEYS, ...CLICK_ID_KEYS];
/**
 * Search engines by the host of their results page. Google is matched whole: Gmail, Docs or Gemini also live under
 * google.com and are not a search. The second Google entry is its Android app, whose referrer is a package name.
 */
const SEARCH_ENGINES: readonly (readonly [RegExp, string])[] = [
  [/^(?:www\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?$/, "google"],
  [/^com\.google\.android\.googlequicksearchbox$/, "google"],
  [/(?:^|\.)bing\.com$/, "bing"],
  [/(?:^|\.)search\.yahoo\.com$/, "yahoo"],
  [/(?:^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(?:^|\.)ecosia\.org$/, "ecosia"],
];
/** Social networks by the host of their links, redirectors included (l.instagram.com, lnkd.in, t.co). */
const SOCIAL_NETWORKS: readonly (readonly [RegExp, string])[] = [
  [/(?:^|\.)tiktok\.com$/, "tiktok"],
  [/(?:^|\.)instagram\.com$/, "instagram"],
  [/(?:^|\.)facebook\.com$/, "facebook"],
  [/(?:^|\.)linkedin\.com$|^lnkd\.in$|^com\.linkedin\.android$/, "linkedin"],
  [/(?:^|\.)youtube\.com$/, "youtube"],
  [/^(?:t\.co|(?:www\.)?(?:x|twitter)\.com)$/, "x"],
];
/** The browser inside a social app names the app, and often sends no referrer at all. */
const SOCIAL_APPS: readonly (readonly [RegExp, string])[] = [
  [/musical_ly|BytedanceWebview|\bTikTok\b/i, "tiktok"],
  [/\bInstagram\b/, "instagram"],
  [/\bFBA[NV]\//, "facebook"],
  [/\bLinkedInApp\b/, "linkedin"],
];
/** The portal drops attribution values outside this alphabet. Click ids are longer than campaign labels. */
const SAFE_VALUE = /^[A-Za-z0-9_.~-]{1,100}$/;
const SAFE_CLICK_ID = /^[A-Za-z0-9_.~-]{1,500}$/;
const safeClickId = (value: string | null | undefined) => Boolean(value && SAFE_CLICK_ID.test(value));

function basePortalUrl({ objective, door }: PortalTarget) {
  if (door === "resume") return new URL(V3_LOGIN_URL).toString();
  const url = new URL(PORTAL_URL);
  if (door === "talk") {
    url.searchParams.set("stage", "welcome");
    url.hash = "conversemos";
  } else if (objective) {
    // "access" goes straight to the account: for pages that already showed their own example.
    url.searchParams.set("stage", door === "access" ? "access" : "explore");
    url.searchParams.set("objective", objective);
  }
  return url.toString();
}

/**
 * Carries campaign attribution into the portal: the URL of this visit first, stored UTMs second.
 * People who sign in ("resume") get a clean link.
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
  const clickId = CLICK_ID_KEYS.find((key) => safeClickId(current.get(key)));
  if (clickId) url.searchParams.set(clickId, String(current.get(clickId)));
  return url.toString();
}

type StoredTouch = Partial<Record<(typeof ATTRIBUTION_KEYS)[number] | "referrer_origin", string | null>>;
type LeadRecord = { last_non_direct_touch?: StoredTouch | null; first_touch?: StoredTouch };

/** The lead record of utils/leadAttribution.ts, or null when it is missing, unreadable or expired. */
function storedLeadRecord(): LeadRecord | null {
  try {
    const record = JSON.parse(window.localStorage.getItem("ruka_lead_attribution_v1") || "null") as (LeadRecord & { expires_at?: number }) | null;
    return record && typeof record.expires_at === "number" && record.expires_at > Date.now() ? record : null;
  } catch {
    return null;
  }
}

/**
 * The campaign of this visitor as the site stored it: the last campaign touch of the lead record
 * (utils/leadAttribution.ts, with utm_term and click ids), then the site-wide UTM store. The URL of the
 * current page still wins in buildPortalUrl; this keeps the campaign after the visitor moved to another page.
 */
export function storedPortalAttribution(): Record<string, string | null | undefined> {
  const record = storedLeadRecord();
  const touch = [record?.last_non_direct_touch, record?.first_touch].find(
    (candidate) => candidate && ATTRIBUTION_KEYS.some((key) => candidate[key]),
  );
  return touch ? { ...touch } : (getStoredUTMParams() as Record<string, string | null | undefined>);
}

function parseUrl(value: string | null | undefined) {
  try {
    return new URL(value ?? "");
  } catch {
    return null;
  }
}

/**
 * The search engine or social network that brought this visitor. The portal treats every *.ruka.ai referrer as its own
 * navigation, so these visits reached it as «Directo» unless the link says where they came from. The referrer of the
 * document counts first; after a full page load inside the site, the last external origin of the lead record does.
 * Without either, the browser of a social app still gives its name.
 */
export function originAttribution(): Record<string, string> {
  const referrer = parseUrl(document.referrer);
  const own = !referrer || referrer.hostname === window.location.hostname || /(?:^|\.)ruka\.ai$/.test(referrer.hostname);
  const origin = own ? parseUrl(storedLeadRecord()?.last_non_direct_touch?.referrer_origin) : referrer;
  const engine = origin && SEARCH_ENGINES.find(([host]) => host.test(origin.hostname));
  if (engine) return { utm_source: engine[1], utm_medium: "organic" };
  const network = origin
    ? SOCIAL_NETWORKS.find(([host]) => host.test(origin.hostname))
    : SOCIAL_APPS.find(([app]) => app.test(window.navigator.userAgent));
  return network ? { utm_source: network[1], utm_medium: "social" } : {};
}

/**
 * Stored attribution of the visitor, with the click id kept as a fallback the URL of the page did not carry.
 * Any campaign, of this visit or stored, wins over the origin of the visit and over the name of the block. It has to
 * be one the portal accepts: a value it would drop must not hide where the visitor came from.
 */
export function attributedPortalUrl(target: PortalTarget) {
  const url = new URL(originPortalUrl(target));
  if (target.term && SAFE_VALUE.test(target.term)) url.searchParams.set("utm_term", target.term);
  // The pages of an ad compare campaigns: an ad with a missing or refused name still counts for its page.
  if (target.door === "access" && target.campaign && !url.searchParams.has("utm_campaign")) url.searchParams.set("utm_campaign", target.campaign);
  return url.toString();
}

function originPortalUrl(target: PortalTarget) {
  const stored = storedPortalAttribution();
  const search = new URLSearchParams(window.location.search);
  if (!CLICK_ID_KEYS.some((key) => safeClickId(search.get(key)))) {
    const clickId = CLICK_ID_KEYS.find((key) => safeClickId(stored[key]));
    if (clickId) search.set(clickId, String(stored[clickId]));
  }
  const url = buildPortalUrl(target, search.toString(), stored);
  const sent = [...new URL(url).searchParams.keys()].filter((key) => (ATTRIBUTION_KEYS as readonly string[]).includes(key));
  const onlyClickId = (id: "ttclid" | "fbclid") => sent.every((key) => key === id) && Boolean(search.get(id) || stored[id]);
  // TikTok adds its click id only to ads, so on its own it names a paid visit.
  if (onlyClickId("ttclid")) {
    return buildPortalUrl(target, search.toString(), { utm_source: "tiktok", utm_medium: "paid_social", utm_campaign: target.campaign });
  }
  // Meta adds its own to ads and posts alike: it names the network and leaves the medium open. The name matters because
  // the portal drops a long click id, and the visit would read as «Directo».
  if (onlyClickId("fbclid")) {
    const { utm_source: network } = originAttribution();
    const source = network === "instagram" || network === "facebook" ? network : "meta";
    return buildPortalUrl(target, search.toString(), { utm_source: source, utm_campaign: target.campaign });
  }
  return sent.length ? url : buildPortalUrl(target, "", { ...originAttribution(), utm_campaign: target.campaign });
}

/** The social app whose own browser is showing the page, or undefined in a regular browser. */
export function socialAppBrowser() {
  return SOCIAL_APPS.find(([app]) => app.test(window.navigator.userAgent))?.[1];
}

/** Stable on the server and first paint; attribution is added once the browser is known. */
export function usePortalHref(target: PortalTarget = {}) {
  const { objective, door, campaign, term } = target;
  const [href, setHref] = useState(() => basePortalUrl({ objective, door }));
  useEffect(() => {
    setHref(attributedPortalUrl({ objective, door, campaign, term }));
  }, [objective, door, campaign, term]);
  return href;
}

/** Version of the landing that sent the event; bump it when the page changes enough to compare funnels. */
export const V3_LANDING_VERSION = "v3.4";

/** Every event of /v3 with the detail it carries. */
export type V3EventDetail = {
  v3_page_view: Record<string, never>;
  v3_section_view: { section: string };
  v3_hero_select: Record<string, never>;
  v3_hero_generate: Record<string, never>;
  /** Sent only when the task changes. */
  v3_task_select: { objective: V3Objective };
  /** The visitor switched the example business. */
  v3_industry_select: { industry: string };
  /** The visitor opened one module of the platform section. */
  v3_module_select: { module: string };
  /** The visitor pointed at one system of the integrations map. */
  v3_integration_focus: { system: string };
  /** Sent once per demo. */
  v3_demo_interact: { demo: string };
  v3_step_view: { step: string };
  v3_faq_open: { question: string };
  /** The form for the CSV of prices was shown, and a file went out. `first` tells that an address was just left; the address never travels. */
  v3_price_csv_open: { file: string };
  v3_price_csv: { file: string; first: boolean };
  /** A price typed in the checker of /precios-mayoristas. Only the reading travels, never the price. */
  v3_price_check: { product: string; reading: "sobre" | "parecido" | "bajo" };
  /** The visitor copied the message for a supplier or the citation of a price. */
  v3_price_copy: { product: string; what: "mensaje" | "cita" };
  /** The visitor said how many purchase invoices the company gets a month. */
  v3_size_select: { size: string };
  /** The visitor opened WhatsApp to send the page to whoever has the SII key. */
  v3_page_share: { channel: "whatsapp" };
  /** The visitor started a video from the beginning. */
  v3_video_play: { video: string };
  v3_cta_click: { cta_location: string; cta_target: "selfonboarding" | "conversemos" | "resume"; objective?: V3Objective };
};

export type V3Event = keyof V3EventDetail;

type V3TrackArgs<E extends V3Event> = V3EventDetail[E] extends Record<string, never> ? [detail?: V3EventDetail[E]] : [detail: V3EventDetail[E]];

/** Pushes straight to the dataLayer, in the shape of the site's other events (utils/dataLayer.ts) and without logging. */
export function trackV3<E extends V3Event>(event: E, ...[detail]: V3TrackArgs<E>) {
  pushV3(event, detail);
}

function pushV3(event: V3Event, detail: object | undefined, delivery: { eventCallback?: () => void; eventTimeout?: number } = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({
    event,
    funnel: "ruka_v3_selfonboarding",
    landing_version: V3_LANDING_VERSION,
    page_path: window.location.pathname,
    ...(detail ?? {}),
    timestamp: new Date().toISOString(),
    ...delivery,
  });
}

/** Longest wait for Google Tag Manager before a tracked link leaves the page anyway. */
const TRACKED_LINK_TIMEOUT_MS = 1000;

/**
 * Tracks a click on a link that leaves the site and follows it once Google Tag Manager has handled the event.
 * The container loads on the first interaction (index.html), so without this wait a visitor who clicks at once
 * would leave before any tag fires. New tabs, modified clicks and other buttons go on untouched.
 */
export function trackV3Exit<E extends V3Event>(click: MouseEvent<HTMLAnchorElement>, event: E, ...detail: V3TrackArgs<E>) {
  const link = click.currentTarget;
  const plain = click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey;
  const sameTab = !link.target || link.target === "_self";
  if (click.defaultPrevented || !plain || !sameTab || typeof window === "undefined") {
    trackV3(event, ...detail);
    return;
  }
  click.preventDefault();
  const href = link.href;
  let left = false;
  const leave = () => {
    if (left) return;
    left = true;
    window.location.assign(href);
  };
  window.setTimeout(leave, TRACKED_LINK_TIMEOUT_MS);
  // GTM calls eventCallback once the tags of this event ran; eventTimeout bounds it inside the container.
  pushV3(event, detail[0], { eventCallback: leave, eventTimeout: TRACKED_LINK_TIMEOUT_MS - 200 });
}
