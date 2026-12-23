import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Helmet } from "react-helmet";
import { MemoryRouter } from "react-router-dom";
import PromiseLanding from "@/pages/PromiseLanding";
import { V3_CTA } from "@/content/v3/portal";
import { promiseCopy, promisePath, promiseSizes, v3Promises, type V3Promise } from "@/content/v3/promises";

const view = (promise: V3Promise, search = "") => {
  const path = promisePath(promise.slug);
  window.history.replaceState({}, "", `${path}${search}`);
  return render(<MemoryRouter initialEntries={[path]}><PromiseLanding /></MemoryRouter>);
};
/** Every «Empezar gratis»: the ones of the page and the ones of the header, the fixed bar and the footer. */
const actions = () => [...document.querySelectorAll<HTMLAnchorElement>("a.v3-btn")].filter((link) => link.textContent?.includes(V3_CTA)).map((link) => new URL(link.href));
const money = (value: number) => `$${value.toLocaleString("es-CL")}`;
const firstAmount = (text = "") => Number((/\$([\d.]+\d)/.exec(text)?.[1] ?? "0").replace(/\./g, ""));

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); window.dataLayer = []; });
afterEach(() => { cleanup(); localStorage.clear(); window.history.replaceState({}, "", "/"); });

describe("landing pages of the four promises", () => {
  it.each(v3Promises)("$slug: keeps the question of the ad and its example", (promise) => {
    view(promise);
    const [heading, ...others] = screen.getAllByRole("heading", { level: 1 });
    expect(others).toHaveLength(0);
    expect(heading.textContent).toBe(promise.headline.join(" "));
    expect(screen.getAllByText(promiseCopy.exampleLabel).length).toBeGreaterThan(0);
    for (const text of [...promise.sees, ...promise.needs, promiseCopy.heroNote]) expect(screen.getByText(text)).toBeTruthy();
  });

  it.each(v3Promises)("$slug: every action opens the account step with the task and the campaign", (promise) => {
    view(promise);
    expect(actions().length).toBeGreaterThanOrEqual(5);
    expect(document.querySelector("footer a[data-v3-cta]")).not.toBeNull();
    for (const url of actions()) {
      expect(Object.fromEntries(url.searchParams)).toMatchObject({ stage: "access", objective: promise.objective, utm_campaign: promise.campaign });
      expect(url.searchParams.has("utm_term")).toBe(false);
    }
  });

  it("keeps the ad that brought the visit after the visitor tells the size of the company", () => {
    view(v3Promises[0], "?utm_source=meta&utm_medium=paid_social&utm_campaign=torneo-quien-factura&utm_content=video-a&fbclid=abc123");
    const size = promiseSizes[1];
    fireEvent.click(screen.getByRole("button", { name: size.label }));
    expect(screen.getByRole("button", { name: size.label }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(size.answer)).toBeTruthy();
    for (const url of actions()) {
      expect(Object.fromEntries(url.searchParams)).toMatchObject({
        utm_source: "meta",
        utm_medium: "paid_social",
        utm_campaign: "torneo-quien-factura",
        utm_content: "video-a",
        utm_term: `facturas-${size.key}`,
        fbclid: "abc123",
      });
    }
    fireEvent.click(screen.getByRole("button", { name: size.label }));
    expect(window.dataLayer?.filter((item) => (item as { event?: string }).event === "v3_size_select")).toHaveLength(1);
  });

  it.each([
    ["only the click id of Meta", "?fbclid=abc123"],
    ["a source without a campaign", "?utm_source=meta&utm_medium=paid_social"],
    ["a campaign name the portal refuses", "?utm_source=meta&utm_medium=paid_social&utm_campaign=Torneo%20Promesas"],
  ])("still counts for its promise an ad with %s", (_, search) => {
    view(v3Promises[1], search);
    for (const url of actions()) expect(url.searchParams.get("utm_campaign")).toBe("torneo-tres-proveedores");
  });

  it("asks a colleague for the key without asking to send it, and keeps the campaign", () => {
    for (const promise of v3Promises) {
      view(promise);
      const share = new URL(screen.getByRole("link", { name: promiseCopy.share }).getAttribute("href")!);
      expect(share.host).toBe("wa.me");
      const text = share.searchParams.get("text")!;
      expect(text).toContain("no me la mandes por aquí");
      const link = new URL(text.slice(text.indexOf("https://")));
      expect(link.pathname).toBe(promisePath(promise.slug));
      expect(link.searchParams.get("utm_campaign")).toBe(promise.campaign);
      cleanup();
    }
  });

  it("shows examples whose figures add up", () => {
    const [invoices, suppliers, payable, increases] = v3Promises.map((promise) => promise.example);
    if (invoices.kind !== "invoices" || suppliers.kind !== "suppliers" || payable.kind !== "payable" || increases.kind !== "increases") throw new Error("orden de las promesas");
    const sum = (rows: readonly { total: number }[]) => rows.reduce((total, row) => total + row.total, 0);
    expect(money(sum(suppliers.rows) + firstAmount(suppliers.more))).toBe(suppliers.figures[0].value);
    expect(money(sum(payable.rows) + firstAmount(payable.more))).toBe(payable.figures[0].value);
    for (const row of payable.rows) {
      expect(invoices.rows).toContainEqual(expect.objectContaining({ supplier: row.supplier, folio: row.folio, total: row.total }));
    }
    for (const row of increases.rows) expect(row.after / row.before).toBeGreaterThan(1.1);
  });

  // The first step only takes the key of the company, a saved key can only be replaced, and the certificate is not confirmed.
  it("does not promise what the portal cannot do yet", () => {
    for (const promise of v3Promises) {
      view(promise);
      const text = document.querySelector("main")!.textContent!;
      expect(text).not.toMatch(/quitas cuando quieras|certificado digital|al instante|garantiz/i);
      expect(text).toContain("no es el SII");
      if (promise.objective === "prices") expect(promise.lead).toContain("Partes con la clave SII de la empresa");
      expect(promise.lead).not.toContain("representante legal");
      cleanup();
    }
  });

  it("stays out of search and has its own shared image", () => {
    const vercel = JSON.parse(readFileSync("vercel.json", "utf8")) as { headers: { source: string }[] };
    expect(JSON.stringify(vercel.headers.filter((item) => item.source.includes("/empieza")))).toContain("noindex");
    for (const promise of v3Promises) {
      view(promise);
      const { metaTags, linkTags } = Helmet.peek();
      expect(metaTags).toContainEqual({ name: "robots", content: "noindex, follow" });
      expect(linkTags).toContainEqual(expect.objectContaining({ rel: "canonical", href: `https://www.ruka.ai${promisePath(promise.slug)}` }));
      expect(existsSync(`public/og-v3/promesa-${promise.slug}.png`)).toBe(true);
      cleanup();
    }
  });

  it("answers with the not found page for a promise that does not exist", () => {
    render(<MemoryRouter initialEntries={["/empieza/no-existe"]}><PromiseLanding /></MemoryRouter>);
    expect(document.querySelector("a[href*='torneo']")).toBeNull();
  });
});
