// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { JSDOM } from "jsdom";
import { existsSync } from "node:fs";
import FacturacionElectronica from "@/pages/FacturacionElectronica";
import { billingContent, billingPath } from "@/content/billingContent";

describe("billing product", () => {
  it("makes emission conditions and the real destination visible without JavaScript", () => {
    const document = new JSDOM(
      renderToStaticMarkup(
        <StaticRouter location={billingPath}>
          <FacturacionElectronica />
        </StaticRouter>,
      ),
    ).window.document;
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelector("h1")?.textContent).toBe(billingContent.h1);
    // Every action opens the self-onboarding; the old biller's own domain is never linked or named.
    expect(document.querySelector('main a[href^="https://onboarding.ruka.ai/selfonboarding"]')).not.toBeNull();
    expect(document.querySelector('main a[href*="rukafactura.cl"]')).toBeNull();
    expect(document.querySelector('main a[href="/register"]')).toBeNull();
    expect(document.querySelector("main")?.textContent).not.toMatch(/RukaFactura\b|rukafactura|Agendar 30 min/);
    expect(document.querySelectorAll("details")).toHaveLength(
      billingContent.faqs.length,
    );
    for (const faq of billingContent.faqs)
      expect(document.querySelector("main")?.textContent).toContain(faq.answer);
    expect(document.querySelectorAll("form")).toHaveLength(0);
    expect(document.getElementById("equipo")?.textContent).toContain("60");
    expect(document.getElementById("equipo")?.textContent).toContain(
      "Aprobar y emitir",
    );
    expect(document.getElementById("mcp")?.textContent).toContain(
      "Integración a coordinar",
    );
    expect(document.getElementById("mcp")?.textContent).toContain(
      "Claude o ChatGPT",
    );
    expect(document.getElementById("mcp")?.textContent).toContain(
      "No es una demo conectada",
    );
    for (const step of [1, 2, 3, 4]) {
      expect(
        document.querySelector(`nav a[href="#facturacion-paso-${step}"]`),
      ).not.toBeNull();
      expect(
        document.getElementById(`facturacion-paso-${step}`),
      ).not.toBeNull();
    }
    for (const img of document.querySelectorAll("main img")) {
      expect(existsSync(`public${img.getAttribute("src")}`)).toBe(true);
      expect(img.getAttribute("alt")).toMatch(/fictici/);
      expect(img.hasAttribute("width") && img.hasAttribute("height")).toBe(
        true,
      );
    }
    expect(document.querySelector("main")?.textContent).not.toMatch(
      /99\.990|249\.990|449\.990|48\s*(h|horas)/,
    );
  });
});
