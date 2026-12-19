import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import V3 from "@/pages/V3";
import { clp } from "@/components/v3/ui/v3Format";
import { v3HeroInvoice, v3HeroLines, v3HeroStages } from "@/content/v3/hero";
import { V3_CTA, V3_EXAMPLE, V3_TRIAL_DAYS, recipeMetrics, trialLastFreeDay } from "@/content/v3/portal";
import { buildPortalUrl, storedPortalAttribution } from "@/utils/v3Onboarding";

// No polyfills on purpose: jsdom has neither matchMedia nor IntersectionObserver, and the page must render
// complete without them. The one test that needs an observer installs its own and removes it.
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.dataLayer = [];
});

const renderV3 = () => render(<MemoryRouter initialEntries={["/v3"]}><V3 /></MemoryRouter>);

const PORTAL = "https://onboarding.ruka.ai/selfonboarding";
const LOGIN = "https://ingresa.ruka.ai/";

describe("self-onboarding links of /v3", () => {
  it("opens the first step of the portal by default", () => {
    expect(buildPortalUrl({})).toBe(PORTAL);
  });

  it("opens a task with its example, keeping the cookie notice in the path", () => {
    expect(buildPortalUrl({ objective: "payments" })).toBe(`${PORTAL}?stage=explore&objective=payments`);
  });

  it("carries the visit's campaign and only the first click id", () => {
    const url = new URL(buildPortalUrl({}, "?utm_source=google&utm_medium=cpc&gclid=abc123&fbclid=zzz"));
    expect(url.searchParams.get("utm_source")).toBe("google");
    expect(url.searchParams.get("utm_medium")).toBe("cpc");
    expect(url.searchParams.get("gclid")).toBe("abc123");
    expect(url.searchParams.has("fbclid")).toBe(false);
  });

  it("falls back to stored campaign values and drops what the portal would reject", () => {
    const url = new URL(buildPortalUrl({}, "?utm_campaign=con%20espacios", { utm_source: "newsletter", utm_campaign: "marzo" }));
    expect(url.searchParams.get("utm_source")).toBe("newsletter");
    expect(url.searchParams.has("utm_campaign")).toBe(false);
  });

  it("keeps the campaign of the lead record after the visitor moved to another page", () => {
    const touch = { utm_source: "google", utm_medium: "cpc", utm_term: "ruka", gclid: "abc123" };
    localStorage.setItem("ruka_lead_attribution_v1", JSON.stringify({ expires_at: Date.now() + 60_000, first_touch: {}, last_non_direct_touch: touch }));
    try {
      expect(storedPortalAttribution()).toMatchObject(touch);
      const url = new URL(buildPortalUrl({ objective: "prices" }, "?gclid=abc123", storedPortalAttribution()));
      expect(url.pathname).toBe("/selfonboarding");
      expect(url.searchParams.get("utm_term")).toBe("ruka");
      expect(url.searchParams.get("gclid")).toBe("abc123");
    } finally {
      localStorage.removeItem("ruka_lead_attribution_v1");
    }
  });

  it("ignores an expired lead record", () => {
    localStorage.setItem("ruka_lead_attribution_v1", JSON.stringify({ expires_at: Date.now() - 1, last_non_direct_touch: { utm_source: "old" } }));
    try {
      expect(storedPortalAttribution().utm_source).not.toBe("old");
    } finally {
      localStorage.removeItem("ruka_lead_attribution_v1");
    }
  });

  it("sends returning users and sales conversations to their own doors", () => {
    expect(buildPortalUrl({ door: "resume" }, "?utm_source=google")).toBe(LOGIN);
    expect(buildPortalUrl({ door: "talk" })).toBe(`${PORTAL}?stage=welcome#conversemos`);
  });
});

describe("Ruka V3 landing", () => {
  it("states the promise in a single H1", () => {
    renderV3();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("sends every primary action to the self-onboarding", () => {
    renderV3();
    const actions = screen.getAllByRole("link", { name: V3_CTA });
    expect(actions.length).toBeGreaterThanOrEqual(4);
    actions.forEach((action) => {
      const url = new URL(action.getAttribute("href") ?? "");
      expect(`${url.origin}${url.pathname}`).toBe(PORTAL);
    });
  });

  it("keeps the eight anchors of the page", () => {
    renderV3();
    ["hero", "tareas", "clientes", "precios", "seguridad", "como-empiezas", "preguntas", "empezar"].forEach((id) => {
      expect(document.getElementById(id)?.tagName).toBe("SECTION");
    });
  });
});

describe("figures the landing computes from the product's rules", () => {
  it("counts the last free day the way the trial does", () => {
    const start = new Date(2026, 11, 17);
    const last = trialLastFreeDay(start);
    expect(Math.round((last.getTime() - start.getTime()) / 86_400_000)).toBe(V3_TRIAL_DAYS - 1);
  });

  it("derives the recipe margin from the example's own cost and price", () => {
    const metrics = recipeMetrics();
    expect(metrics.salePrice).toBe(V3_EXAMPLE.baseSalePrice);
    expect(metrics.marginValue).toBe(metrics.netSale - metrics.unitCost);
    expect(metrics.marginPercentage).toBe(Math.round((metrics.marginValue / metrics.netSale) * 100));
  });
});

describe("hero of /v3: one invoice, worked by the agents", () => {
  it("adds up the invoice from its own lines", () => {
    const digits = (value: string) => Number(value.replace(/\D/g, ""));
    const net = v3HeroLines.reduce((sum, line) => sum + digits(line.total), 0);
    expect(digits(v3HeroInvoice.net)).toBe(net);
    expect(digits(v3HeroInvoice.vat)).toBe(Math.round(net * 0.19));
    expect(digits(v3HeroInvoice.total)).toBe(net + Math.round(net * 0.19));
  });

  it("names the stages of the invoice as plain text, never as headings", () => {
    renderV3();
    const hero = document.getElementById("hero") as HTMLElement;
    expect(hero.querySelectorAll("h2").length).toBe(0);
    v3HeroStages.forEach((stage) => {
      expect(within(hero).getAllByText(stage.label).length).toBeGreaterThan(0);
    });
  });
});

describe("fixed action bar of phones", () => {
  type Watcher = { callback: IntersectionObserverCallback; targets: Set<Element>; instance: IntersectionObserver };

  /** A real-shaped IntersectionObserver the test drives by hand. */
  function installObserver() {
    const watchers: Watcher[] = [];
    class ManualObserver {
      private readonly watcher: Watcher;
      constructor(callback: IntersectionObserverCallback) {
        this.watcher = { callback, targets: new Set(), instance: this as unknown as IntersectionObserver };
        watchers.push(this.watcher);
      }
      observe(target: Element) { this.watcher.targets.add(target); }
      unobserve(target: Element) { this.watcher.targets.delete(target); }
      disconnect() { this.watcher.targets.clear(); }
      takeRecords() { return []; }
    }
    vi.stubGlobal("IntersectionObserver", ManualObserver);
    const report = (target: Element, isIntersecting: boolean) => {
      watchers
        .filter((watcher) => watcher.targets.has(target))
        .forEach((watcher) => watcher.callback([{ target, isIntersecting } as IntersectionObserverEntry], watcher.instance));
    };
    return { report };
  }

  it("stays out of the way while an action of the page is on screen", () => {
    const { report } = installObserver();
    renderV3();
    const bar = document.querySelector('[aria-label="Acción principal"]') as HTMLElement;
    expect(bar.getAttribute("aria-hidden")).toBe("true");
    const actions = Array.from(document.querySelectorAll("#v3-main [data-v3-cta]"));
    expect(actions.length).toBeGreaterThan(0);

    act(() => report(actions[0], true));
    expect(bar.getAttribute("aria-hidden")).toBe("true");

    act(() => report(actions[0], false));
    expect(bar.getAttribute("aria-hidden")).toBe("false");

    act(() => report(actions[1], true));
    expect(bar.getAttribute("aria-hidden")).toBe("true");
  });
});
