import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { SupplierProfileView } from "@/components/suppliers/SupplierProfileView";
import { searchAttribution } from "@/utils/v3Onboarding";
import records from "../../config/supplier-profiles.json";
import type { SupplierProfile } from "@/types/supplier";

const profile = records.find((row) => row.slug === "agrosuper")! as SupplierProfile;
const RECORD = "ruka_lead_attribution_v1";

const arriveFrom = (referrer: string, search = "") => {
  Object.defineProperty(document, "referrer", { value: referrer, configurable: true });
  window.history.replaceState({}, "", `/proveedores/${profile.slug}${search}`);
};
const remember = (touch: Record<string, string | null>, expiresIn = 60_000) =>
  localStorage.setItem(RECORD, JSON.stringify({ expires_at: Date.now() + expiresIn, first_touch: touch, last_non_direct_touch: touch }));
const view = <MemoryRouter><SupplierProfileView profile={profile} /></MemoryRouter>;
const invitation = () => {
  render(view);
  const section = screen.getByRole("region", { name: `¿Le compras a ${profile.name}?` });
  return new URL(section.querySelector<HTMLAnchorElement>("a[data-v3-cta]")!.href);
};
const params = (url: URL) => Object.fromEntries(url.searchParams);

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); arriveFrom(""); });
afterEach(() => { cleanup(); localStorage.clear(); arriveFrom(""); window.history.replaceState({}, "", "/"); });

describe("search visits on their way to the portal", () => {
  it.each([
    ["https://www.google.com/", "google"],
    ["https://www.google.cl/", "google"],
    ["https://google.com.ar/", "google"],
    ["android-app://com.google.android.googlequicksearchbox/", "google"],
    ["https://www.bing.com/", "bing"],
    ["https://cl.search.yahoo.com/", "yahoo"],
    ["https://duckduckgo.com/", "duckduckgo"],
    ["https://www.ecosia.org/", "ecosia"],
  ])("names %s as an organic visit", (referrer, source) => {
    arriveFrom(referrer);
    expect(searchAttribution()).toEqual({ utm_source: source, utm_medium: "organic" });
  });

  it.each(["", "not a url", "https://mail.google.com/", "https://gemini.google.com/", "https://google.com.example.org/", "https://notbing.com/", "https://www.tiktok.com/", "https://onboarding.ruka.ai/"])(
    "does not turn «%s» into a search",
    (referrer) => {
      arriveFrom(referrer);
      expect(searchAttribution()).toEqual({});
    },
  );

  it("remembers the search after a full page load inside the site, and only while the record lives", () => {
    remember({ referrer_origin: "https://www.google.com" });
    arriveFrom("https://www.ruka.ai/proveedores");
    expect(searchAttribution()).toEqual({ utm_source: "google", utm_medium: "organic" });
    remember({ referrer_origin: "https://www.google.com" }, -1);
    expect(searchAttribution()).toEqual({});
  });

  it("prefers where this visit came from over an older search", () => {
    remember({ referrer_origin: "https://www.google.com" });
    arriveFrom("https://www.linkedin.com/");
    expect(searchAttribution()).toEqual({});
  });
});

describe("price invitation of a company profile", () => {
  it("opens the price task and tells the portal the visit came from a search", () => {
    arriveFrom("https://www.google.com/");
    expect(params(invitation())).toEqual({
      stage: "explore", objective: "prices", utm_source: "google", utm_medium: "organic", utm_campaign: "directorio-precios",
    });
  });

  it("names only the block when the origin is unknown, so the visit stays direct", () => {
    expect(params(invitation())).toEqual({ stage: "explore", objective: "prices", utm_campaign: "directorio-precios" });
  });

  it("never replaces a campaign of this visit", () => {
    arriveFrom("https://www.google.com/", "?utm_source=google&utm_medium=cpc&gclid=abc123");
    expect(params(invitation())).toEqual({ stage: "explore", objective: "prices", utm_source: "google", utm_medium: "cpc", gclid: "abc123" });
  });

  it("never replaces a stored campaign, even one that only left a click id", () => {
    remember({ gclid: "abc123" });
    arriveFrom("https://www.google.com/");
    expect(params(invitation())).toEqual({ stage: "explore", objective: "prices", gclid: "abc123" });
  });

  it("comes before the details of the company and is in the server HTML", () => {
    const html = renderToString(view);
    expect(html.indexOf("precios-proveedor")).toBeGreaterThan(html.indexOf("<h1"));
    expect(html.indexOf("precios-proveedor")).toBeLessThan(html.indexOf('id="identidad"'));
    expect(html).toContain("https://onboarding.ruka.ai/selfonboarding?stage=explore&amp;objective=prices");
  });

  it("says which key brings the product detail before the click", () => {
    render(view);
    expect(screen.getByText(/necesitas la clave del representante legal en el SII o un certificado digital/)).toBeTruthy();
  });

  it("does not claim that this company raised its prices", () => {
    render(view);
    const text = screen.getByRole("region", { name: `¿Le compras a ${profile.name}?` }).textContent!;
    expect(text).toContain("Ruka compara solo tus propias facturas: no publica los precios de esta empresa.");
    expect(text).not.toMatch(/te subió|ha subido|cliente de Ruka/i);
  });
});
