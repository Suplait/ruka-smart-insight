import assert from "node:assert/strict";
import { test } from "node:test";
import { composeDocument, routeAssetTags } from "./prerender-route-assets.mjs";

const manifest = {
  "index.html": { file: "assets/index-a.js", css: ["assets/index-a.css"], isEntry: true, imports: ["_react-r.js"], dynamicImports: ["src/pages/V3.tsx"] },
  "_react-r.js": { file: "assets/react-r.js" },
  "_shared-s.js": { file: "assets/shared-s.js", css: ["assets/shared-s.css"], imports: ["_react-r.js"] },
  "src/pages/V3.tsx": { file: "assets/V3-v.js", css: ["assets/V3-v.css"], isDynamicEntry: true, imports: ["_react-r.js", "_shared-s.js"], dynamicImports: ["src/scene.ts"] },
  "src/scene.ts": { file: "assets/scene-x.js", css: ["assets/scene-x.css"], isDynamicEntry: true },
};
const baseHtml = '<html><head><script type="module" crossorigin src="/assets/index-a.js"></script><link rel="modulepreload" crossorigin href="/assets/react-r.js"><link rel="stylesheet" crossorigin href="/assets/index-a.css"></head><body><!-- APP:START --><div id="root"></div><!-- APP:END --></body></html>';

test("returns the stylesheet and modulepreload of the chunk and of its static imports", () => {
  assert.equal(routeAssetTags(manifest, "src/pages/V3.tsx", ""), [
    '<link rel="stylesheet" crossorigin href="/assets/shared-s.css">',
    '<link rel="stylesheet" crossorigin href="/assets/V3-v.css">',
    '<link rel="modulepreload" fetchpriority="low" crossorigin href="/assets/react-r.js">',
    '<link rel="modulepreload" fetchpriority="low" crossorigin href="/assets/shared-s.js">',
    '<link rel="modulepreload" fetchpriority="low" crossorigin href="/assets/V3-v.js">',
  ].join("\n    "));
});

test("leaves out what the base head already references", () => {
  const tags = routeAssetTags(manifest, "src/pages/V3.tsx", baseHtml);
  assert.ok(!tags.includes("react-r.js"));
  assert.ok(tags.includes("/assets/V3-v.css") && tags.includes("/assets/V3-v.js"));
});

test("does not follow dynamic imports", () => {
  assert.ok(!routeAssetTags(manifest, "src/pages/V3.tsx", "").includes("scene-x"));
});

test("fails when the entry is missing", () => {
  assert.throws(() => routeAssetTags(manifest, "src/pages/Nope.tsx", ""), /Nope\.tsx/);
  assert.throws(() => routeAssetTags(undefined, "src/pages/V3.tsx", ""), /V3\.tsx/);
});

test("places route styles after the global stylesheet and keeps `$` sequences of the markup intact", () => {
  const html = composeDocument(baseHtml, { html: "<p>$99.990 $& $1</p>", head: "<title>t</title>", htmlAttributes: "" }, routeAssetTags(manifest, "src/pages/V3.tsx", baseHtml));
  assert.ok(html.indexOf("/assets/index-a.css") < html.indexOf("/assets/V3-v.css"));
  assert.ok(html.indexOf("/assets/V3-v.css") < html.indexOf("</head>"));
  assert.ok(html.includes("<p>$99.990 $& $1</p>"));
  assert.ok(html.includes('<html lang="es-CL">'));
});

test("lets the styles and the font win the first paint, only on routes that ship their own assets", () => {
  const page = { html: "", head: "", htmlAttributes: "" };
  const withAssets = composeDocument(baseHtml, page, routeAssetTags(manifest, "src/pages/V3.tsx", baseHtml));
  assert.ok(withAssets.includes('<script type="module" fetchpriority="low" crossorigin src="/assets/index-a.js">'));
  assert.ok(!/rel="modulepreload" crossorigin/.test(withAssets));
  assert.ok(!composeDocument(baseHtml, page).includes("fetchpriority"));
});
