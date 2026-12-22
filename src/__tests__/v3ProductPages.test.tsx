// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { JSDOM } from "jsdom";
import type { ComponentType } from "react";
import RegistroDeCompras from "@/pages/RegistroDeCompras";
import ConciliacionAutomatica from "@/pages/ConciliacionAutomatica";
import CuentasPorPagar from "@/pages/CuentasPorPagar";
import PanelControl from "@/pages/PanelControl";
import Stock from "@/pages/Stock";
import { productPages } from "@/content/productPages";
import { productLinks } from "@/content/siteNavigation";

const PAGES: [keyof typeof productPages, ComponentType][] = [
  ["registro", RegistroDeCompras],
  ["conciliacion", ConciliacionAutomatica],
  ["cuentas", CuentasPorPagar],
  ["panel", PanelControl],
  ["stock", Stock],
];

const FORBIDDEN = /\bERP\b|cada noche|reclamar|No eliges plan|retiene la diferencia|una por RUT|Bsale|Nubox|Defontana|rukafactura|Agendar 30 min/i;

describe("product pages in the landing's language", () => {
  for (const [key, Page] of PAGES) {
    const content = productPages[key];
    it(`${content.path}: landing chrome, self-onboarding on its task and no form`, () => {
      const document = new JSDOM(renderToStaticMarkup(<StaticRouter location={content.path}><Page /></StaticRouter>)).window.document;
      expect(document.querySelectorAll("h1")).toHaveLength(1);
      expect(document.querySelector("h1")?.textContent).toBe(content.h1);
      expect(document.querySelector("header.v3-header")).not.toBeNull();
      expect(document.querySelector("footer.v3-footer, .v3-footer")).not.toBeNull();

      // The actions open the self-onboarding, on the product's own task when it has one.
      const portal = Array.from(document.querySelectorAll('main a[href^="https://onboarding.ruka.ai/selfonboarding"]')).map((link) => link.getAttribute("href") ?? "");
      expect(portal.length).toBeGreaterThan(1);
      if ("objective" in content) expect(portal.some((href) => href.includes(`objective=${content.objective}`))).toBe(true);
      expect(document.querySelectorAll("form,input")).toHaveLength(0);
      expect(document.querySelector('main a[href="/register"]')).toBeNull();

      // Text that search engines and assistants read: steps, needs, limit and every answer of the FAQPage.
      const main = document.querySelector("main")?.textContent ?? "";
      for (const step of content.flow) expect(main).toContain(step.title);
      for (const need of content.needs) expect(main).toContain(need);
      expect(main).toContain(content.limit);
      expect(document.querySelectorAll("#preguntas details")).toHaveLength(content.faqs.length);
      for (const faq of content.faqs) expect(main).toContain(faq.answer);
      expect(main).not.toMatch(FORBIDDEN);

      // Every other product is one real link away.
      for (const link of productLinks.filter((item) => item.href !== content.path)) {
        expect(document.querySelector(`#productos a[href="${link.href}"]`)).not.toBeNull();
      }
    });
  }

  it("keeps the purchase tour's captures in the server HTML", () => {
    const html = renderToStaticMarkup(<StaticRouter location="/productos/registro-de-compras"><RegistroDeCompras /></StaticRouter>);
    expect(html).toContain('src="/assets/registro-compras/facturas-en-bandeja.webp"');
    expect(html).toContain("Mira cómo se registra una compra.");
  });
});
