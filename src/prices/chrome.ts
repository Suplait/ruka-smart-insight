import { attributedPortalUrl, trackV3, trackV3Exit, V3_LOGIN_URL, V3_PORTAL_URL, type V3Objective } from "@/utils/v3Onboarding";
import { extractUTMParams, saveUTMParams } from "@/utils/utmTracker";

/**
 * The header, footer and links of the site without React. The markup is the one V3Chrome.tsx renders on the server
 * (scripts/prices/template.mjs); this file only gives it the same behaviour, so a page of prices weighs a few kilobytes.
 * A change in how V3Chrome opens, closes or names its panels has to land here too: src/__tests__/pricesBrowser.test.tsx holds both together.
 */
const HOVER_OPEN_MS = 90;
const HOVER_CLOSE_MS = 180;
const PHONE = "(max-width: 1023.98px)";
const all = <T extends HTMLElement>(selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(selector));

function header() {
  const root = document.querySelector<HTMLElement>(".v3-header");
  if (!root) return;
  const sentinel = document.querySelector(".v3-header-sentinel");
  if (sentinel) new IntersectionObserver(([entry]) => root.setAttribute("data-scrolled", String(!entry.isIntersecting))).observe(sentinel);
  panels(root);
  phoneMenu(root);
}

function panels(root: HTMLElement) {
  const nav = root.querySelector<HTMLElement>(".v3-nav");
  const triggers = all<HTMLButtonElement>("[data-v3-trigger]", root);
  let open = "";
  let timer = 0;
  let hoverOpenedAt = 0;
  const show = (name: string) => {
    open = name;
    if (name) root.setAttribute("data-panel", name);
    else root.removeAttribute("data-panel");
    for (const trigger of triggers) {
      const active = trigger.dataset.v3Trigger === name;
      trigger.setAttribute("aria-expanded", String(active));
      document.getElementById(trigger.getAttribute("aria-controls") ?? "")?.setAttribute("data-state", active ? "open" : "closed");
    }
  };
  const close = () => {
    window.clearTimeout(timer);
    if (open) show("");
  };
  for (const trigger of triggers) {
    const name = trigger.dataset.v3Trigger ?? "";
    trigger.addEventListener("click", () => {
      window.clearTimeout(timer);
      // A click right after the hover opened the panel confirms it instead of closing it.
      const justHovered = open === name && performance.now() - hoverOpenedAt < 400;
      show(open === name && !justHovered ? "" : name);
    });
    trigger.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      show(name);
      const panel = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => panel?.querySelector<HTMLElement>("a[href]")?.focus()));
    });
    const item = trigger.closest("li");
    item?.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer);
      if (open === name) return;
      timer = window.setTimeout(() => {
        hoverOpenedAt = performance.now();
        show(name);
      }, open ? 0 : HOVER_OPEN_MS);
    });
    item?.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => show(""), HOVER_CLOSE_MS);
    });
  }
  const outside = (event: Event) => {
    if (open && !(event.target instanceof Node && nav?.contains(event.target))) close();
  };
  document.addEventListener("pointerdown", outside);
  document.addEventListener("focusin", outside);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !open) return;
    const trigger = triggers.find((node) => node.dataset.v3Trigger === open);
    close();
    trigger?.focus();
  });
}

function phoneMenu(root: HTMLElement) {
  const button = root.querySelector<HTMLButtonElement>(".v3-header__menu-btn");
  const menu = root.querySelector<HTMLElement>(".v3-menu");
  if (!button || !menu) return;
  let open = false;
  const set = (next: boolean) => {
    open = next;
    root.setAttribute("data-menu", next ? "open" : "closed");
    menu.setAttribute("data-state", next ? "open" : "closed");
    button.setAttribute("aria-expanded", String(next));
    button.setAttribute("aria-label", next ? "Cerrar el menú" : "Abrir el menú");
    document.documentElement.style.overflow = next ? "hidden" : "";
  };
  button.addEventListener("click", () => set(!open));
  menu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) set(false);
  });
  window.matchMedia(PHONE).addEventListener("change", (event) => {
    if (open && !event.matches) set(false);
  });
  document.addEventListener("keydown", (event) => {
    if (!open) return;
    if (event.key === "Escape") {
      set(false);
      button.focus();
      return;
    }
    if (event.key !== "Tab") return;
    const stops = all<HTMLElement>("a[href], button:not([disabled])", root).filter((node) => node.getClientRects().length > 0);
    const [first, last] = [stops[0], stops[stops.length - 1]];
    if (!first) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

/** Phones: the fixed action shows while no other «Empezar gratis» is on screen. */
function stickyAction() {
  const bar = document.querySelector<HTMLElement>(".v3-sticky");
  if (!bar) return;
  const inView = new Set<Element>();
  const phone = window.matchMedia(PHONE);
  const sync = () => {
    const visible = phone.matches && inView.size === 0;
    bar.classList.toggle("is-visible", visible);
    bar.setAttribute("aria-hidden", String(!visible));
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) inView.add(entry.target);
      else inView.delete(entry.target);
    }
    sync();
  });
  // The comparison of the page and the form of the CSV have their own controls at the bottom of the screen: the bar steps aside for them too.
  for (const node of all("#v3-main [data-v3-cta], .v3-footer [data-v3-cta], [data-pm-check], [data-pm-jump], [data-pm-csv]")) observer.observe(node);
  phone.addEventListener("change", sync);
}

const PLACES: readonly (readonly [string, string])[] = [
  [".v3-header__actions", "header"],
  [".v3-header__mobile", "header_mobile"],
  [".v3-menu", "menu_mobile"],
  [".v3-sticky", "sticky_mobile"],
  [".v3-footer", "footer"],
];

/** The links to the portal carry where the visit came from and report their click, as V3Button.tsx does. */
export function portalLinks(campaign: string) {
  const login = new URL(V3_LOGIN_URL).href;
  for (const link of all<HTMLAnchorElement>("a[href]")) {
    const resume = link.href === login;
    if (!resume && !link.href.startsWith(V3_PORTAL_URL)) continue;
    const url = new URL(link.href);
    const talk = url.hash === "#conversemos";
    const objective = (url.searchParams.get("objective") ?? undefined) as V3Objective | undefined;
    const door = resume ? "resume" : talk ? "talk" : undefined;
    if (!resume) link.href = attributedPortalUrl({ objective, door, campaign: talk ? undefined : campaign });
    const location = link.dataset.cta ?? PLACES.find(([selector]) => link.closest(selector))?.[1] ?? "page";
    link.addEventListener("click", (event) => {
      trackV3Exit(event as unknown as Parameters<typeof trackV3Exit>[0], "v3_cta_click", {
        cta_location: location,
        cta_target: resume ? "resume" : talk ? "conversemos" : "selfonboarding",
        ...(objective ? { objective } : {}),
      });
    });
  }
}

/** «Clientes con subdominio», with a native dialog in place of the React one. */
function subdomain() {
  const button = document.querySelector<HTMLButtonElement>('.v3-footer__link--button[aria-haspopup="dialog"]');
  if (!button) return;
  button.addEventListener("click", () => {
    const dialog = document.createElement("dialog");
    dialog.className = "pm-dialog";
    dialog.setAttribute("aria-labelledby", "pm-dialog-title");
    dialog.innerHTML = `<form method="dialog"><h2 id="pm-dialog-title" class="v3-h3">Entra a tu empresa</h2><label class="v3-label" for="pm-subdomain">Subdominio</label><div class="pm-dialog__field"><input id="pm-subdomain" class="v3-input" placeholder="tu-empresa" autocomplete="off" autocapitalize="none" spellcheck="false" required pattern="[A-Za-z0-9\\-]+" title="Sólo letras, números y guiones"><span>.ruka.ai</span></div><p class="v3-hint">Si no lo conoces, está en tu grupo de WhatsApp de soporte.</p><div class="pm-dialog__acts"><button type="submit" class="v3-btn">Entrar</button><button type="button" class="v3-btn v3-btn--ghost" data-close>Cancelar</button></div></form>`;
    document.querySelector(".v3-root")?.append(dialog);
    dialog.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => dialog.remove());
    dialog.querySelector("form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = dialog.querySelector("input")?.value.trim().toLowerCase();
      if (value && /^[a-z0-9-]+$/.test(value)) window.location.assign(`https://${value}.ruka.ai/`);
    });
    dialog.showModal();
  });
}

/** One page view and the first view of each section, with the names the rest of the site uses. */
function views() {
  trackV3("v3_page_view");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const section = entry.target.getAttribute("data-v3-section");
      if (section) trackV3("v3_section_view", { section });
    }
  }, { rootMargin: "-35% 0px -35% 0px" });
  for (const node of all("[data-v3-section]")) observer.observe(node);
}

/** The lead record of the site keeps the origin of the visit when it goes on to another page. It can wait for a quiet moment. */
function remember() {
  const record = () => void import("@/utils/leadAttribution").then(({ captureLeadAttribution }) => captureLeadAttribution(), () => undefined);
  if ("requestIdleCallback" in window) window.requestIdleCallback(record, { timeout: 2500 });
  else setTimeout(record, 1200);
}

export function startChrome(campaign: string) {
  saveUTMParams(extractUTMParams());
  portalLinks(campaign);
  header();
  stickyAction();
  subdomain();
  views();
  remember();
}
