// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { JSDOM } from "jsdom";
import Security from "@/pages/Security";
import Accountants from "@/pages/Accountants";
import Restaurantes from "@/pages/Restaurantes";
import Hoteles from "@/pages/Hoteles";
import Retail from "@/pages/Retail";
import { industryPages } from "@/content/v3/industryPages";
import { securitySections } from "@/content/securityContent";

describe("trust and industry journeys", () => {
  it("publishes scoped security information, not infrastructure details or unsupported certifications", () => {
    const document = new JSDOM(renderToStaticMarkup(<StaticRouter location="/seguridad"><Security /></StaticRouter>)).window.document;
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    for (const section of securitySections) {
      expect(document.querySelector(`#${section.id}`)).not.toBeNull();
      for (const p of section.paragraphs) expect(document.querySelector("main")?.textContent).toContain(p);
    }
    expect(document.querySelector('main a[href="mailto:privacidad@ruka.ai"]')).not.toBeNull();
    expect(document.querySelector("main")?.textContent).not.toMatch(/ISO 27001|SOC 2|99[.,]9|TLS 1\.3|pg-ruka|rukadb|PITR|no entren/i);
  });
  it("gives accountants distinct product journeys without another form or pricing", () => {
    const document = new JSDOM(renderToStaticMarkup(<StaticRouter location="/contadores"><Accountants /></StaticRouter>)).window.document;
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    for (const path of ["/productos/registro-de-compras", "/productos/facturacion-electronica", "/desarrolladores/guias/compras-revisadas-erp", "/ayuda/preparar-cierre-contable"]) expect(document.querySelector(`main a[href="${path}"]`)).not.toBeNull();
    expect(document.querySelector("main")?.textContent).toContain("Un borrador F29 no es una declaración presentada o pagada.");
    expect(document.querySelectorAll("form")).toHaveLength(0);
    expect(document.querySelector("main")?.textContent).not.toMatch(/99\.990|249\.990|449\.990|comisión|exclusividad/);
  });
  const industryViews = { restaurantes: Restaurantes, hoteles: Hoteles, retail: Retail } as const;
  for (const industry of ["restaurantes", "hoteles", "retail"] as const) it(`${industry}: its own process and tasks, and the self-onboarding instead of a form`, () => {
    const Page = industryViews[industry];
    const content = industryPages[industry];
    const document = new JSDOM(renderToStaticMarkup(<StaticRouter location={content.path}><Page /></StaticRouter>)).window.document;
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelector("h1")?.textContent).toBe(content.h1);
    const process = document.getElementById("un-proceso");
    expect(process?.querySelectorAll("ol > li")).toHaveLength(3);
    expect(process?.textContent).toContain("Ejemplo ilustrativo");
    expect(process?.querySelector(`a[href="${content.process.link.to}"]`)).not.toBeNull();
    expect(document.querySelectorAll("#tareas article")).toHaveLength(6);
    expect(document.querySelectorAll("form,input")).toHaveLength(0);
    expect(document.querySelector('main a[href="/register"]')).toBeNull();
    expect(document.querySelector('main a[href^="https://onboarding.ruka.ai/selfonboarding"]')).not.toBeNull();
    expect(document.querySelectorAll("#preguntas details")).toHaveLength(content.faqs.length);
    expect(document.querySelector("main")?.textContent).not.toMatch(/\bERP\b|Bsale|Nubox|Defontana/);
  });
});
