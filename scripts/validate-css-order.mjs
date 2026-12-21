// The v3 tokens and generic classes (base.css) must load before the stylesheets of the sections that refine them.
// A page that imports base.css on its own makes Rollup split it into a chunk that loads last, and only the
// production build shows it.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

const pages = ["index.html", "productos/stock/index.html", "restaurantes/index.html", "blog/index.html"];
for (const page of pages) {
  const html = await readFile(path.join("dist", page), "utf8");
  const sheets = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/g)].map((match) => match[1]);
  const texts = await Promise.all(sheets.map((href) => readFile(path.join("dist", href), "utf8")));
  const base = texts.findIndex((css) => /--v3-bg:\s*#070a13/.test(css));
  assert.notEqual(base, -1, `${page}: no stylesheet carries the v3 tokens`);
  const close = sheets.findIndex((href) => /\/V3Close-/.test(href));
  if (close !== -1) assert(base < close, `${page}: base.css loads after the styles of the sections`);
}
console.log(`V3 stylesheet order passed for ${pages.length} pages.`);
