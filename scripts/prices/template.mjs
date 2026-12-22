import { BODY_MARK, HEAD_MARK } from "./layout.mjs";

/**
 * The template of the price pages: the built index.html of the site (analytics, icons, metadata of the browser) without
 * its app, with the frame of the site already rendered and the small script and stylesheet of src/prices.
 */
export function pricesTemplate({ baseHtml, frame, bodyText, manifest }) {
  const entry = Object.values(manifest).find((chunk) => chunk.isEntry);
  if (!entry?.css?.length) throw new Error("El paquete de precios no trae su hoja de estilos");
  const head = [
    `<link rel="preload" as="font" type="font/woff2" crossorigin href="${frame.font}">`,
    ...entry.css.map((file) => `<link rel="stylesheet" href="/${file}">`),
    `<script type="module" src="/${entry.file}"></script>`,
    HEAD_MARK,
  ].join("\n");
  const page = baseHtml
    .replace(/\s*<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->\s*/, "\n")
    // The app of the site stays out: mounted here it would replace the page with its own «no encontrada».
    .replace(/\s*<script type="module"[^>]*src="\/assets\/[^"]*"[^>]*><\/script>/g, "")
    .replace(/\s*<link rel="(?:modulepreload|stylesheet)"[^>]*href="\/assets\/[^"]*"[^>]*>/g, "")
    .replace(/<html\b[^>]*>/, '<html lang="es-CL">')
    .replace(/<!-- APP:START -->[\s\S]*?<!-- APP:END -->/, () => frame.html.replace(bodyText, () => BODY_MARK))
    .replace("</head>", () => `${head}\n</head>`);
  for (const mark of [HEAD_MARK, BODY_MARK]) if (page.split(mark).length !== 2) throw new Error(`La plantilla de precios necesita ${mark} una sola vez`);
  if (/<div id="root"|src\/main\.tsx/.test(page)) throw new Error("La plantilla de precios todavía carga la aplicación del sitio");
  return page;
}
