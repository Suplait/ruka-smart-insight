import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { SupplierProfileView } from "@/components/suppliers/SupplierProfileView";
import { originAttribution } from "@/utils/v3Onboarding";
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
afterEach(() => { vi.restoreAllMocks(); cleanup(); localStorage.clear(); arriveFrom(""); window.history.replaceState({}, "", "/"); });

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
    expect(originAttribution()).toEqual({ utm_source: source, utm_medium: "organic" });
  });

  it.each(["", "not a url", "https://mail.google.com/", "https://gemini.google.com/", "https://google.com.example.org/", "https://notbing.com/", "https://nottiktok.com/", "https://tiktok.com.example.org/", "https://netflix.com/", "https://onboarding.ruka.ai/"])(
    "does not name «%s»",
    (referrer) => {
      arriveFrom(referrer);
      expect(originAttribution()).toEqual({});
    },
  );

  it("remembers the search after a full page load inside the site, and only while the record lives", () => {
    remember({ referrer_origin: "https://www.google.com" });
    arriveFrom("https://www.ruka.ai/proveedores");
    expect(originAttribution()).toEqual({ utm_source: "google", utm_medium: "organic" });
    remember({ referrer_origin: "https://www.google.com" }, -1);
    expect(originAttribution()).toEqual({});
  });

  it("prefers where this visit came from over an older search", () => {
    remember({ referrer_origin: "https://www.google.com" });
    arriveFrom("https://www.linkedin.com/");
    expect(originAttribution()).toEqual({ utm_source: "linkedin", utm_medium: "social" });
    arriveFrom("https://www.example.org/");
    expect(originAttribution()).toEqual({});
  });
});

describe("social visits on their way to the portal", () => {
  const browse = (agent: string) => vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue(agent);

  it.each([
    ["https://www.tiktok.com/", "tiktok"],
    ["https://l.instagram.com/", "instagram"],
    ["https://lm.facebook.com/", "facebook"],
    ["https://www.linkedin.com/", "linkedin"],
    ["https://lnkd.in/", "linkedin"],
    ["android-app://com.linkedin.android/", "linkedin"],
    ["https://m.youtube.com/", "youtube"],
    ["https://t.co/", "x"],
  ])("names %s as a social visit", (referrer, source) => {
    arriveFrom(referrer);
    expect(originAttribution()).toEqual({ utm_source: source, utm_medium: "social" });
  });

  it.each([
    ["Mozilla/5.0 (iPhone) Mobile/21F90 musical_ly_35.1.0 JsSdk/2.0 BytedanceWebview/d8a21c6", "tiktok"],
    ["Mozilla/5.0 (iPhone) Mobile/21F90 Instagram 340.0.3.27.90", "instagram"],
    ["Mozilla/5.0 (iPhone) Mobile/21F90 [FBAN/FBIOS;FBAV/470.0.0.40.104]", "facebook"],
    ["Mozilla/5.0 (iPhone) Mobile/21F90 [LinkedInApp]/9.29", "linkedin"],
  ])("names the app when it sends no referrer: %s", (agent, source) => {
    browse(agent);
    expect(originAttribution()).toEqual({ utm_source: source, utm_medium: "social" });
  });

  it("trusts a referrer over the name of the app", () => {
    browse("Mozilla/5.0 Instagram 340.0");
    arriveFrom("https://www.google.com/");
    expect(originAttribution()).toEqual({ utm_source: "google", utm_medium: "organic" });
  });

  it("names a TikTok ad without UTMs, even when its click id is too long for the portal", () => {
    const ad = { stage: "explore", objective: "prices", utm_source: "tiktok", utm_medium: "paid_social", utm_campaign: "directorio-precios" };
    arriveFrom("https://www.tiktok.com/", "?ttclid=E.C.P.abc-123");
    expect(params(invitation())).toEqual({ ...ad, ttclid: "E.C.P.abc-123" });
    cleanup();
    arriveFrom("https://www.tiktok.com/", `?ttclid=${"a".repeat(600)}`);
    expect(params(invitation())).toEqual(ad);
  });

  it("keeps the UTMs of a TikTok ad that has them", () => {
    arriveFrom("https://www.tiktok.com/", "?utm_source=tiktok&utm_medium=cpc&utm_campaign=gastro&ttclid=abc");
    expect(params(invitation())).toMatchObject({ utm_source: "tiktok", utm_medium: "cpc", utm_campaign: "gastro", ttclid: "abc" });
  });

  it("names the network of a Meta click without UTMs, and does not guess whether it was an ad", () => {
    const visit = { stage: "explore", objective: "prices", utm_campaign: "directorio-precios" };
    const fbclid = `IwY2xjaw${"a".repeat(170)}_aem_b`;
    arriveFrom("https://l.instagram.com/", `?fbclid=${fbclid}`);
    expect(params(invitation())).toEqual({ ...visit, utm_source: "instagram", fbclid });
    cleanup();
    arriveFrom("https://l.facebook.com/", `?fbclid=${"a".repeat(600)}`);
    expect(params(invitation())).toEqual({ ...visit, utm_source: "facebook" });
    cleanup();
    arriveFrom("", "?fbclid=abc");
    expect(params(invitation())).toEqual({ ...visit, utm_source: "meta", fbclid: "abc" });
  });

  it("keeps the UTMs of a post that Meta tagged with its click id", () => {
    arriveFrom("https://l.instagram.com/", "?utm_source=instagram&utm_medium=social&utm_campaign=perfil&fbclid=abc");
    expect(params(invitation())).toEqual({
      stage: "explore", objective: "prices", utm_source: "instagram", utm_medium: "social", utm_campaign: "perfil", fbclid: "abc",
    });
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
