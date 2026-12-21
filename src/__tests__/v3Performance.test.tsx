// @vitest-environment node
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { renderV3OnServer } from "./support/v3ServerRender";

/** Delivery rules of the new landing that can be read from the source: no layout shift on mount, no eager engine. */
const walk = (directory: string): string[] => readdirSync(directory).flatMap((name) => {
  const file = path.join(directory, name);
  return statSync(file).isDirectory() ? walk(file) : [file];
});
const read = (file: string) => readFileSync(file, "utf8");
// The lab holds prototypes that the page does not import.
const sources = [...walk("src/components/v3").filter((file) => /\.tsx?$/.test(file) && !file.includes(`${path.sep}lab${path.sep}`)), "src/pages/V3.tsx"];
const styles = walk("src/styles/v3").filter((file) => file.endsWith(".css"));
const base = read("src/styles/v3/base.css");
const keyframes = (css: string, name: string) => css.match(new RegExp(`@keyframes ${name}\\s*\\{((?:[^{}]*\\{[^{}]*\\})*)[^{}]*\\}`))?.[1];

describe("hero paint of the new landing", () => {
  const dom = new JSDOM(renderV3OnServer().document).window.document;
  const hero = dom.getElementById("hero");

  it("keeps the H1, the subtitle and the action out of the entrance animation", () => {
    const h1 = hero?.querySelector("h1");
    expect(h1).not.toBeNull();
    const animated = (node: Element | null | undefined) => {
      for (let current = node; current && current !== dom.body; current = current.parentElement) {
        if (/\bv3-(enter|reveal)\b/.test(current.getAttribute("class") ?? "")) return current.getAttribute("class");
      }
      return null;
    };
    expect(animated(h1)).toBeNull();
    expect(animated(h1?.parentElement?.querySelector("p"))).toBeNull();
    expect(animated([...(hero?.querySelectorAll("a") ?? [])].find((link) => link.textContent?.includes("Empezar gratis")))).toBeNull();
  });

  it("never fades in what the server already painted", () => {
    const enter = keyframes(base, "v3-enter");
    expect(enter, "@keyframes v3-enter").toBeDefined();
    expect(enter).not.toMatch(/opacity/);
    expect(base).toMatch(/html\[data-prerendered\]\s+\.v3-enter\s*\{[^}]*animation-duration:\s*0s/);
  });

  it("reserves the headline's lines with metric fallbacks for desktop and Android", () => {
    expect(base).toMatch(/font-family:\s*"Figtree Fallback";/);
    expect(base).toMatch(/font-family:\s*"Figtree Fallback Android";[^}]*local\("Roboto"\)/s);
    expect(base).toMatch(/--v3-font:[^;]*"Figtree Fallback"[^;]*"Figtree Fallback Android"/);
  });

  it("marks the document as prerendered right before mounting, not before the route chunk loads", () => {
    const main = read("src/main.tsx");
    expect(main.indexOf("data-prerendered")).toBeGreaterThan(main.indexOf("App.preloadPage"));
    expect(main.indexOf("data-prerendered")).toBeLessThan(main.indexOf("createRoot"));
  });
});

describe("scene engine of the new landing", () => {
  it("is never a static import", () => {
    const eager = sources.filter((file) => /^\s*import\s[^;]*from\s+["'](three|@react-three\/[^"']+)["']/m.test(read(file)));
    expect(eager).toEqual([]);
  });

  it("is not loaded for visitors who asked for less motion or less data", () => {
    const loaders = sources.filter((file) => /import\(\s*["'](three|@react-three\/[^"']+)["']\s*\)/.test(read(file)));
    for (const file of loaders) {
      expect(read(file), file).toMatch(/prefers-reduced-motion/);
      expect(read(file), file).toMatch(/saveData/);
    }
  });

  it("listens to scroll and pointer movement passively", () => {
    const active = sources.flatMap((file) => {
      const source = read(file);
      return [...source.matchAll(/addEventListener\(\s*["'](scroll|wheel|touchmove|pointermove)["'][^;]*;/g)]
        .filter((match) => !/passive:\s*true/.test(match[0]))
        .map((match) => `${file}: ${match[0].slice(0, 80)}`);
    });
    expect(active).toEqual([]);
  });

  it("ships its stylesheets with the route, not with a font or script from another origin", () => {
    for (const file of styles) expect(read(file), file).not.toMatch(/@import\s+(url\()?["']https?:/);
    expect(read("src/pages/V3.tsx")).toMatch(/rel="preload"\s+as="font"/);
  });
});
