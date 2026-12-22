// @vitest-environment node
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { resourceLinks } from "@/content/siteNavigation";
import contract from "@/content/v3/seoContract.json";
import { renderV3OnServer } from "./support/v3ServerRender";

/**
 * Navbar and footer carry most of the internal links the root passes to the rest of the site. They must be real
 * anchors in the server HTML (closed panels included) and come from one shared module.
 */
const navigationModules = import.meta.glob("@/content/siteNavigation.ts", { eager: true }) as Record<string, Record<string, unknown>>;
const navigation = Object.values(navigationModules)[0];
const source = (file: string) => readFileSync(file, "utf8");

type NavLink = { label: string; href: string };

/** Every `{ label, href | to }` pair found anywhere in the module, whatever its grouping. */
function collectLinks(value: unknown, output: NavLink[] = []): NavLink[] {
  if (!value || typeof value !== "object") return output;
  if (Array.isArray(value)) {
    value.forEach((item) => collectLinks(item, output));
    return output;
  }
  const record = value as Record<string, unknown>;
  const href = record.href ?? record.to;
  if (typeof record.label === "string" && typeof href === "string") output.push({ label: record.label, href });
  Object.values(record).forEach((item) => collectLinks(item, output));
  return output;
}

let dom: Document;
beforeAll(() => {
  dom = new JSDOM(renderV3OnServer().document).window.document;
});
const anchors = () => [...dom.querySelectorAll("a[href]")].map((link) => ({ href: link.getAttribute("href") ?? "", label: (link.textContent ?? "").replace(/\s+/g, " ").trim(), aria: link.getAttribute("aria-label") ?? "" }));

describe("shared navigation of the site", () => {
  it("exists as one module with the six lists of the specification", () => {
    expect(navigation, "src/content/siteNavigation.ts").toBeDefined();
    for (const list of ["productLinks", "industryLinks", "exploreLinks", "oneLinks", "companyLinks", "socialLinks"]) {
      expect(collectLinks(navigation?.[list]).length, list).toBeGreaterThan(0);
    }
  });

  it("is the one source of Navbar, Footer and the chrome of the landing", () => {
    for (const file of ["src/components/Navbar.tsx", "src/components/Footer.tsx", "src/components/v3/V3Chrome.tsx"]) {
      expect(source(file), file).toMatch(/from ["']@\/content\/siteNavigation["']/);
    }
  });

  it("reaches the server HTML complete: every href and label of the module", () => {
    const links = collectLinks(navigation);
    expect(links.length).toBeGreaterThanOrEqual(25);
    const rendered = anchors();
    const missing = links.filter((link) => !rendered.some((anchor) => anchor.href === link.href && (anchor.label.includes(link.label) || anchor.aria.includes(link.label))));
    expect(missing).toEqual([]);
  });

  it("keeps navigation in a labelled nav outside main", () => {
    const nav = dom.querySelector('nav[aria-label="Navegación principal"]');
    expect(nav).not.toBeNull();
    expect(nav?.closest("main")).toBeNull();
  });

  it("renders closed panels without `hidden` or Radix portals, so their links are in the HTML", () => {
    for (const href of ["/productos/facturacion-electronica", "/restaurantes", "/hoteles", "/retail", "/one"]) {
      const inNav = [...dom.querySelectorAll(`nav a[href="${href}"]`)];
      expect(inNav.length, href).toBeGreaterThan(0);
      expect(inNav.some((link) => !link.closest("[hidden]")), href).toBe(true);
    }
  });
});

describe("internal destinations of the landing", () => {
  it("links the closed list of 25", () => {
    expect(contract.internalHrefs).toHaveLength(25);
    const rendered = new Set(anchors().map((anchor) => anchor.href));
    expect(contract.internalHrefs.filter((href) => !rendered.has(href))).toEqual([]);
  });

  it("points every internal link at a route the app serves", () => {
    const app = source("src/App.tsx");
    // Pages outside the app: the app would answer «no encontrada», so their links load a new document.
    const outside = resourceLinks.filter((link) => link.outside).map((link) => link.href);
    for (const href of outside) expect(app, href).not.toContain(`path="${href}`);
    const internal = [...new Set(anchors().map((anchor) => anchor.href).filter((href) => href.startsWith("/")))];
    const unknown = internal.filter((href) => {
      const path = href.split(/[?#]/)[0] || "/";
      return !app.includes(`path="${path}"`);
    });
    expect(unknown).toEqual(outside);
  });

  it("keeps the eight anchors, with the plans under #precios", () => {
    for (const { id } of contract.sections) expect(dom.getElementById(id)?.tagName, id).toBe("SECTION");
    expect(dom.getElementById("planes")).toBeNull();
    const inPage = anchors().map((anchor) => anchor.href).filter((href) => href.startsWith("#") && href.length > 1);
    expect(inPage.filter((href) => !dom.getElementById(href.slice(1)))).toEqual([]);
  });

  it("offers the footer actions decided with the owner", () => {
    const footer = dom.querySelector("footer");
    const labels = [...(footer?.querySelectorAll("a, button") ?? [])].map((node) => (node.textContent ?? "").replace(/\s+/g, " ").trim());
    for (const label of ["Empezar gratis", "Entrar a Ruka", "Hablar con ventas", "Agendar 30 min", "Clientes con subdominio"]) {
      expect(labels, label).toContain(label);
    }
    expect(footer?.querySelector('a[href="/register"]')).not.toBeNull();
    expect(footer?.textContent).toContain("General del Canto 50, Providencia, Santiago");
    expect(footer?.textContent).toContain("1209 Orange St., Wilmington, Delaware");
  });
});
