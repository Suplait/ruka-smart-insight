// @vitest-environment node
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { htmlToMarkdown } from "../../scripts/generate-discovery-files.mjs";
import { visibleWordCount } from "../../scripts/seo-body-text.mjs";
import { checkLanding } from "../../scripts/v3-landing-rules.mjs";
import internalRoutes from "@/content/internalRouteSeo.json";
import contract from "@/content/v3/seoContract.json";
import { renderV3OnServer } from "./support/v3ServerRender";

/**
 * The server HTML of the new landing is the page: everything a crawler or a reader without JavaScript gets.
 * These assertions run on a real server render, with no browser globals, exactly as the prerender does.
 */
let page: ReturnType<typeof renderV3OnServer>;
let dom: Document;
let failures: string[];

beforeAll(() => {
  page = renderV3OnServer();
  dom = new JSDOM(page.document).window.document;
  failures = checkLanding(page.document, contract);
});

const about = (pattern: RegExp) => failures.filter((failure) => pattern.test(failure));
const words = (node: Element) => (node.textContent ?? "").split(/\s+/).filter((token) => /\p{L}/u.test(token)).length;

describe("server render of the new landing", () => {
  it("renders without a browser", () => {
    expect(page.body.length).toBeGreaterThan(1000);
  });

  it("has one H1, identical to the heading the validator expects, and one main", () => {
    const h1 = [...dom.querySelectorAll("h1")];
    expect(h1).toHaveLength(1);
    const text = h1[0].innerHTML.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    expect(text).toBe(contract.h1);
    if (!contract.indexable) expect(internalRoutes[contract.path as keyof typeof internalRoutes].heading).toBe(contract.h1);
    expect(dom.querySelectorAll("main")).toHaveLength(1);
  });

  it("keeps the eight sections with their agreed H2", () => {
    expect(about(/<section id=|H2|<h2>|salto de nivel/)).toEqual([]);
  });

  it(`carries at least ${contract.minVisibleWords} visible words`, () => {
    expect(visibleWordCount(page.document)).toBeGreaterThanOrEqual(contract.minVisibleWords);
  });

  it("hides nothing with inline opacity and ships no canvas or password field", () => {
    expect(page.body).not.toMatch(/style="[^"]*opacity:\s*0(?![.\d])/);
    expect(page.body).not.toContain("<canvas");
    expect(dom.querySelector('input[type="password"]')).toBeNull();
  });

  it("marks interface replicas as decoration that search snippets must not quote", () => {
    const replicas = [...dom.querySelectorAll('main [aria-hidden="true"]')].filter((node) => !node.parentElement?.closest('[aria-hidden="true"]') && words(node) > 5);
    expect(replicas.length).toBeGreaterThan(0);
    const unmarked = replicas.filter((node) => !node.closest("[data-nosnippet]")).map((node) => (node.textContent ?? "").replace(/\s+/g, " ").slice(0, 60));
    expect(unmarked).toEqual([]);
  });

  it("preloads exactly one font", () => {
    expect(page.head.match(/<link[^>]*as="font"[^>]*>/g) ?? []).toHaveLength(1);
    expect(page.head).toMatch(/rel="preload"[^>]*as="font"[^>]*type="font\/woff2"|as="font"[^>]*rel="preload"/);
  });

  it("has the six task headings inside their panels", () => {
    expect(about(/#tareas: (falta el <h3>|el <h3>)/)).toEqual([]);
  });

  it("has the five steps as an ordered list", () => {
    const lists = [...(dom.getElementById("como-empiezas")?.querySelectorAll("ol") ?? [])].filter((list) => !list.closest('[aria-hidden="true"], [hidden]'));
    expect(lists.map((list) => list.children.length)).toContain(5);
  });

  it("never hides text with `hidden`: it would be lost from /index.md and llms-full.txt", () => {
    const lost = [...dom.querySelectorAll("main [hidden]")].filter((node) => words(node) > 0).map((node) => (node.textContent ?? "").replace(/\s+/g, " ").slice(0, 60));
    expect(lost).toEqual([]);
  });

  it("uses none of the wordings the product cannot back", () => {
    expect(about(/cadena prohibida|variante de la oferta|no se nombra/)).toEqual([]);
  });

  it("names the billers as text and keeps the published proof", () => {
    expect(about(/facturador|falta el texto visible|#clientes: falta el <h3>/)).toEqual([]);
  });

  it("links the closed list of internal destinations and the contextual links of each section", () => {
    expect(about(/falta <a href=|falta el enlace|#hero: no lleva enlaces/)).toEqual([]);
  });

  it("prints the ten questions literally, as details with a plain summary", () => {
    expect(about(/#preguntas|respuesta ausente/)).toEqual([]);
  });

  it("meets the whole contract", () => {
    expect(failures).toEqual([]);
  });
});

describe("reading versions built from the landing (/index.md, llms-full.txt)", () => {
  // The exporter refuses noindex pages, so the render is wrapped in a document without robots, as it will be at "/".
  const markdown = () => htmlToMarkdown(`<!doctype html><html><head><title>${contract.title}</title></head><body>${page.body}</body></html>`, "https://www.ruka.ai/");

  it("contains the six tasks", () => {
    const text = markdown();
    for (const label of contract.taskHeadings) expect(text).toContain(`### ${label}`);
  });

  it("contains the five steps", () => {
    const steps = [...(dom.getElementById("como-empiezas")?.querySelectorAll("ol > li") ?? [])].slice(0, 5);
    expect(steps).toHaveLength(5);
    const text = markdown().replace(/\s+/g, " ");
    for (const step of steps) {
      const title = (step.querySelector("h3, h4, strong, b, p")?.textContent ?? "").replace(/\s+/g, " ").trim();
      expect(title).not.toBe("");
      expect(text).toContain(title);
    }
  });

  it("contains the ten questions with their answers, each under a single heading", () => {
    const text = markdown();
    for (const { question, answer } of contract.faq) {
      expect(text).toContain(`### ${question}`);
      expect(text.replace(/\\/g, "")).toContain(answer);
    }
    expect(text).not.toContain("### ###");
  });
});
