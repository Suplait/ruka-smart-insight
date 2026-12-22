/**
 * Head tags a prerendered route needs so it paints styled before any script runs: the stylesheets of its lazy chunk
 * and a modulepreload for that chunk and its static imports. Pure, so the build and its test share it.
 *
 * `manifest` is Vite's `.vite/manifest.json` (`vite build --manifest`); `entry` is a key of it, e.g.
 * `src/pages/V3.tsx`. Dynamic imports are not followed: they load when the page asks for them.
 */
export function routeAssets(manifest, entry) {
  if (!manifest?.[entry]) throw new Error(`Prerender entry missing from the Vite manifest: ${entry}`);
  const styles = [];
  const scripts = [];
  const seen = new Set();
  const visit = (key) => {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest[key];
    if (!chunk) throw new Error(`Vite manifest has no chunk for ${key} (imported from ${entry})`);
    // Dependencies first: their styles must precede the styles that build on them.
    for (const imported of chunk.imports ?? []) visit(imported);
    for (const file of chunk.css ?? []) if (!styles.includes(file)) styles.push(file);
    if (!scripts.includes(chunk.file)) scripts.push(chunk.file);
  };
  visit(entry);
  return { styles, scripts };
}

/**
 * The server HTML is readable without scripts, so on these routes they must not compete with the stylesheets and the
 * font for the first paint. Routes without assets of their own (Ruka One) keep the base head as it is.
 */
const scriptsAfterPaint = (html) => html.replace(/<(script type="module"|link rel="modulepreload")(?! fetchpriority)/g, '<$1 fetchpriority="low"');

/** The tags for `entry`, leaving out every file the base document already references. */
export function routeAssetTags(manifest, entry, baseHtml = "") {
  const { styles, scripts } = routeAssets(manifest, entry);
  const missing = (file) => !baseHtml.includes(`"/${file}"`);
  return [
    ...styles.filter(missing).map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...scripts.filter(missing).map((file) => `<link rel="modulepreload" fetchpriority="low" crossorigin href="/${file}">`),
  ].join("\n    ");
}

/** Places the rendered app and its head inside the built index.html. Route assets go right after the global ones. */
export function composeDocument(baseHtml, rendered, assetTags = "") {
  const languageAttributes = rendered.htmlAttributes || 'lang="es-CL"';
  const app = `<!-- APP:START --><div id="root">${rendered.html}</div><!-- APP:END -->`;
  const head = `\n    <!-- PRERENDER:HEAD:START -->\n    ${[assetTags, rendered.head].filter(Boolean).join("\n    ")}\n    <!-- PRERENDER:HEAD:END -->\n`;
  return (assetTags ? scriptsAfterPaint(baseHtml) : baseHtml)
    .replace(/\s*<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->\s*/, "\n")
    .replace(/<html\b[^>]*>/, `<html ${languageAttributes}>`)
    .replace(/<!-- APP:START -->[\s\S]*?<!-- APP:END -->/, () => app)
    .replace("</head>", () => `${head}  </head>`);
}
