import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bodyText, normalizeText } from "./seo-body-text.mjs";
import { validateProcessDossierPdf } from "./validate-process-dossier-pdf.mjs";
import { routeAssets } from "./prerender-route-assets.mjs";
import { checkLanding, checkLandingHead } from "./v3-landing-rules.mjs";
import { supplierPageTitle } from "../src/utils/supplierMetadata.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteOrigin = "https://www.ruka.ai";
const pageModified = JSON.parse(await readFile(path.join(projectRoot, "src/content/pageModified.json"), "utf8"));
const suppliers = JSON.parse(await readFile(path.join(projectRoot, "config/supplier-profiles.json"), "utf8"));
const oneTitle = "Agentes de IA a medida para empresas | Ruka One";
const oneDescription = "Procesos que funcionan en ventas, atención, operaciones, finanzas y back office: agentes de IA y automatización a medida, implementados y medidos por Ruka One.";
const oneServiceDescription = "Ruka One es un servicio en el que Ruka toma un problema u oportunidad concreta de una empresa, en ventas, marketing, atención, operaciones, finanzas o back office, diseña e implementa la solución con agentes de IA, automatizaciones e integraciones sobre sus sistemas, la acompaña en operación y la mejora contra indicadores acordados.";
const oneH1 = "Nos hacemos cargo del trabajo que hoy le quita tiempo a tu equipo.";

const routes = [
  { path: "/herramientas/margen-markup", title: "Calculadora de margen y markup: no son lo mismo | Ruka", h1: "Un margen de 40% no es sumar 40%.", canonical: `${siteOrigin}/herramientas/margen-markup`, schema: ["Organization", "WebSite", "WebApplication", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" },
  { path: "/productos/facturacion-electronica", title: "Facturación electrónica y gestión contable en Chile | Ruka", h1: "Facturación electrónica. Todo a mano.", canonical: `${siteOrigin}/productos/facturacion-electronica`, schema: ["Organization", "WebSite", "Service", "WebPage", "BreadcrumbList", "FAQPage"], lastmod: "2026-10-27" },
  {
    path: "/",
    title: "Agentes de IA para compras, inventario y costos | Ruka.ai",
    canonical: `${siteOrigin}/`,
    h1: "Agentes de IA que cuidan el margen de tu negocio.",
    schema: ["Organization", "WebSite", "SoftwareApplication", "FAQPage", "WebPage"],
  },
  {
    path: "/about",
    title: "Quiénes somos: historia y fundadores de Ruka.ai",
    canonical: `${siteOrigin}/about`,
    h1: "No empezamos con Ruka.",
    schema: ["Organization", "WebSite", "AboutPage", "Person", "BreadcrumbList"],
  },
  {
    path: "/register",
    title: "Agentes IA para automatizar trabajo operativo | Ruka",
    canonical: `${siteOrigin}/register`,
    h1: "Cuéntanos qué trabajo manual quieres dejar de hacer.",
    schema: ["Organization", "WebSite", "WebPage", "SoftwareApplication", "FAQPage", "BreadcrumbList"],
  },
  {
    path: "/restaurantes",
    title: "Agentes de IA para restaurantes: compras, costos y pagos | Ruka",
    canonical: `${siteOrigin}/restaurantes`,
    h1: "Agentes de IA para las compras de tu restaurante.",
    schema: ["Organization", "WebSite", "WebPage", "SoftwareApplication", "FAQPage", "BreadcrumbList"],
  },
  {
    path: "/hoteles",
    title: "Agentes de IA para hoteles: compras, recepción y pagos | Ruka",
    canonical: `${siteOrigin}/hoteles`,
    h1: "Agentes de IA para las compras de tu hotel.",
    schema: ["Organization", "WebSite", "WebPage", "SoftwareApplication", "FAQPage", "BreadcrumbList"],
  },
  {
    path: "/retail",
    title: "Agentes de IA para retail: compras, recepción y pagos | Ruka",
    canonical: `${siteOrigin}/retail`,
    h1: "Agentes de IA para las compras de tu negocio retail.",
    schema: ["Organization", "WebSite", "WebPage", "SoftwareApplication", "FAQPage", "BreadcrumbList"],
  },
  {
    path: "/productos/panel-control",
    title: "Control de costos y margen por producto | Ruka",
    canonical: `${siteOrigin}/productos/panel-control`,
    h1: "Ve cuánto te deja cada producto, sin rehacer planillas.",
    schema: ["Organization", "WebSite", "Service", "WebPage", "BreadcrumbList", "FAQPage"],
  },
  {
    path: "/productos/cuentas-por-pagar",
    title: "Automatiza cuentas por pagar y pagos a proveedores | Ruka",
    canonical: `${siteOrigin}/productos/cuentas-por-pagar`,
    h1: "Deja el pago a proveedores listo para el banco.",
    schema: ["Organization", "WebSite", "Service", "WebPage", "BreadcrumbList", "FAQPage"],
  },
  {
    path: "/productos/registro-de-compras",
    title: "Registro de compras automático desde el SII | Ruka",
    canonical: `${siteOrigin}/productos/registro-de-compras`,
    h1: "Tus facturas llegan. Ruka las registra.",
    schema: ["Organization", "WebSite", "Service", "WebPage", "BreadcrumbList", "FAQPage"],
  },
  {
    path: "/productos/conciliacion-automatica",
    title: "Conciliación de facturas con recepción y precios | Ruka",
    canonical: `${siteOrigin}/productos/conciliacion-automatica`,
    h1: "Factura, recepción y precio. Ruka revisa que todo calce.",
    schema: ["Organization", "WebSite", "Service", "WebPage", "BreadcrumbList", "FAQPage"],
  },
  {
    path: "/productos/stock",
    title: "Inventario teórico y control de stock | Ruka",
    canonical: `${siteOrigin}/productos/stock`,
    h1: "Lo que debería haber, contra lo que cuentas.",
    schema: ["Organization", "WebSite", "Service", "WebPage", "BreadcrumbList", "FAQPage"],
  },
  {
    path: "/integraciones",
    title: "Integraciones de Ruka | ERP, POS, SII y más",
    canonical: `${siteOrigin}/integraciones`,
    h1: "Trabajamos donde ya vive tu operación.",
    schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "FAQPage", "ItemList"],
  },
  {
    path: "/privacy",
    title: "Política de Privacidad | Ruka.ai",
    canonical: `${siteOrigin}/privacy`,
    h1: "Política de Privacidad",
    schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"],
  },
  {
    path: "/terms",
    title: "Términos y Condiciones | Ruka.ai",
    canonical: `${siteOrigin}/terms`,
    h1: "Términos y Condiciones",
    schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"],
  },
  {
    path: "/one",
    title: oneTitle,
    canonical: `${siteOrigin}/one`,
    h1: oneH1,
    schema: ["Organization", "WebSite", "Service", "WebPage", "BreadcrumbList", "FAQPage"],
    ogImage: `${siteOrigin}/ruka-one-og.png`,
  },
];

const integrationGuides = JSON.parse(await readFile(path.join(projectRoot, "src/content/integrationGuides.json"), "utf8"));
const purchaseGuides = JSON.parse(await readFile(path.join(projectRoot, "src/content/purchaseGuides.json"), "utf8"));
const apiGuides = JSON.parse(await readFile(path.join(projectRoot, "src/content/apiGuides.json"), "utf8"));
const comparisons = JSON.parse(await readFile(path.join(projectRoot, "src/content/comparisons.json"), "utf8"));
const helpGuides = JSON.parse(await readFile(path.join(projectRoot, "src/content/helpGuides.json"), "utf8"));
routes.push({ path: "/proveedores", title: "Proveedores en Chile: busca por nombre o RUT | Ruka", h1: "Encuentra la empresa. Ten claro con quién compras.", canonical: `${siteOrigin}/proveedores`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" });
const supplierManifest = JSON.parse(await readFile(path.join(projectRoot, "src/content/supplierManifest.json"), "utf8"));
const supplierPages = Math.ceil(suppliers.length / supplierManifest.pageSize);
for (let page = 2; page <= supplierPages; page++) routes.push({ path: `/proveedores/pagina/${page}`, title: `Proveedores en Chile — página ${page} de ${supplierPages} | Ruka`, h1: "Encuentra la empresa. Ten claro con quién compras.", canonical: `${siteOrigin}/proveedores/pagina/${page}`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" });
for (const profile of suppliers) routes.push({ path: `/proveedores/${profile.slug}`, title: supplierPageTitle(profile), h1: profile.name, canonical: `${siteOrigin}/proveedores/${profile.slug}`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "FAQPage"], lastmod: profile.reviewedAt });
routes.push({ path: "/seguridad", title: "Seguridad y tratamiento de datos en Ruka | Ruka", h1: "Tus datos son parte de tu operación.", canonical: `${siteOrigin}/seguridad`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" });
routes.push({ path: "/contadores", title: "Ruka para contadores: compras y gestión contable | Ruka", h1: "Menos perseguir documentos. Más tiempo para revisar.", canonical: `${siteOrigin}/contadores`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" });
routes.push({ path: "/indice-precios-restaurantes", title: "Índice de precios para restaurantes: qué subió en 2026 | Ruka", h1: "Lo que más les subió a los restaurantes en 2026.", canonical: `${siteOrigin}/indice-precios-restaurantes`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "FAQPage", "Dataset"], lastmod: "2026-12-22" });
routes.push({ path: "/ayuda", title: "Ayuda de Ruka: compras, recepción, pagos y facturación | Ruka", h1: "Encuentra el paso que te falta.", canonical: `${siteOrigin}/ayuda`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" });
for (const guide of helpGuides) routes.push({ path: `/ayuda/${guide.slug}`, title: `${guide.title} | Ayuda Ruka`, h1: guide.title, canonical: `${siteOrigin}/ayuda/${guide.slug}`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "TechArticle"], lastmod: "2026-10-26" });
routes.push({ path: "/comparar", title: "Ruka vs. otras soluciones: compara por proceso | Ruka", h1: "Elige por el trabajo que necesitas resolver.", canonical: `${siteOrigin}/comparar`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" });
for (const comparison of comparisons) routes.push({ path: `/comparar/${comparison.slug}`, title: comparison.title, h1: `Ruka vs. ${comparison.brand}`, canonical: `${siteOrigin}/comparar/${comparison.slug}`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "Article", "FAQPage"], lastmod: comparison.reviewedAt });
for (const guide of apiGuides) routes.push({ path: `/desarrolladores/guias/${guide.slug}`, title: guide.metaTitle, h1: guide.title, canonical: `${siteOrigin}/desarrolladores/guias/${guide.slug}`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "TechArticle"], lastmod: "2026-10-26" });
routes.push({ path: "/guias/compras", title: "Guías de compras, documentos y revisión SII | Ruka", h1: "Una compra. Varias decisiones que conviene separar.", canonical: `${siteOrigin}/guias/compras`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-26" });
for (const guide of purchaseGuides) routes.push({ path: `/guias/compras/${guide.slug}`, title: guide.metaTitle, h1: guide.title, canonical: `${siteOrigin}/guias/compras/${guide.slug}`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "Article"], lastmod: guide.reviewedAt });
for (const [routePath, title, h1, tool] of [
  ["/novedades", "Novedades de Ruka: recursos, guías y mejoras | Ruka", "Lo nuevo. Y para qué te sirve.", false],
  ["/recursos", "Recursos para compras, costos y automatización | Ruka", "Resuelve una tarea. Sigue con tu operación.", false],
  ["/desarrolladores", "API de Ruka: compras, documentos y webhooks | Ruka", "Tus datos operativos. En lo que quieras construir.", false],
  ["/herramientas/costo-unitario", "Calculadora de costo unitario por kilo, litro o unidad | Ruka", "Cajas distintas. Un costo comparable.", true],
  ["/herramientas/variacion-costos", "Calculadora de variación de costos de compra | Ruka", "¿Subió el precio o cambió el formato?", true],
]) routes.push({ path: routePath, title, h1, canonical: `${siteOrigin}${routePath}`, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", ...(tool ? ["WebApplication"] : [])], lastmod: "2026-10-26" });
routes.push({ path: "/partners", title: "Automatización para consultoras de restaurantes | Ruka", canonical: `${siteOrigin}/partners`, h1: "Tu experiencia. Más alcance.", schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "FAQPage", "Service"], ogImage: `${siteOrigin}/partners-og.png`, imageAltIncludes: "Ruka para consultoras de restaurantes", lastmod: "2026-10-15" });
routes.push({ path: "/procesos/registrar-compras-toteat", title: "Registrar compras en Toteat: guía para tu equipo | Ruka", canonical: `${siteOrigin}/procesos/registrar-compras-toteat`, h1: "Llevar una compra a Toteat sin volver a ingresarla a mano.", schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList"], lastmod: "2026-10-15" });
for (const guide of integrationGuides) {
  routes.push({ path: `/integraciones/${guide.slug}`, title: guide.title, canonical: `${siteOrigin}/integraciones/${guide.slug}`, h1: guide.headline, schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "FAQPage"], lastmod: guide.reviewedAt });
}
routes.push({ path: "/herramientas/conciliar-factura-orden-recepcion", title: "Conciliar factura, orden y recepción en CSV gratis | Ruka", canonical: `${siteOrigin}/herramientas/conciliar-factura-orden-recepcion`, h1: "¿Lo que te cobran es lo que pediste y recibiste?", schema: ["Organization", "WebSite", "WebPage", "BreadcrumbList", "FAQPage", "WebApplication"], lastmod: "2026-10-15" });

const blogPostsDirectory = path.join(projectRoot, "src", "content", "blog", "posts");
const blogPostFiles = (await readdir(blogPostsDirectory)).filter((file) => file.endsWith(".json"));
const blogPosts = await Promise.all(
  blogPostFiles.map(async (file) => JSON.parse(await readFile(path.join(blogPostsDirectory, file), "utf8"))),
);
blogPosts.sort((a, b) => b.datePublished.localeCompare(a.datePublished));

routes.push({
  path: "/blog",
  title: "Guías de automatización operativa | Blog de Ruka",
  canonical: `${siteOrigin}/blog`,
  h1: "Menos tareas. Más operación.",
  schema: ["Organization", "WebSite", "CollectionPage", "ItemList", "BreadcrumbList"],
  lastmod: blogPosts.map((post) => post.dateModified).sort().at(-1),
});

for (const post of blogPosts) {
  routes.push({
    path: `/blog/${post.slug}`,
    title: post.metaTitle,
    canonical: `${siteOrigin}/blog/${post.slug}`,
    h1: post.title,
    schema: ["Organization", "WebSite", "WebPage", "BlogPosting", "FAQPage", "BreadcrumbList"],
    lastmod: post.dateModified,
    articleImage: `${siteOrigin}${post.heroImage.src}`,
  });
}

const noIndexRoutes = [
  {
    path: "/productos/ejemplo",
    title: "Página de producto de ejemplo | Ruka.ai",
    canonical: `${siteOrigin}/productos/ejemplo`,
    h1: "Lorem Ipsum Dolor Sit Amet",
  },
  {
    path: "/one/contacto",
    title: "Cuéntanos tu proceso | Ruka One",
    canonical: `${siteOrigin}/one/contacto`,
    h1: "¿Qué proceso quieres que funcione mejor?",
  },
  {
    path: "/empieza/quien-factura",
    title: "¿Quién le está facturando a tu empresa? | Ruka.ai",
    canonical: `${siteOrigin}/empieza/quien-factura`,
    h1: "¿Quién le está facturando a tu empresa?",
  },
  {
    path: "/empieza/tres-proveedores",
    title: "¿Qué tres proveedores se llevan más plata? | Ruka.ai",
    canonical: `${siteOrigin}/empieza/tres-proveedores`,
    h1: "¿Qué tres proveedores se llevan más plata de tu empresa?",
  },
  {
    path: "/empieza/por-pagar",
    title: "¿Cuánto falta por pagar a tus proveedores? | Ruka.ai",
    canonical: `${siteOrigin}/empieza/por-pagar`,
    h1: "¿Cuánto falta por pagar a tus proveedores?",
  },
  {
    path: "/empieza/que-subio",
    title: "¿Qué producto te subió de precio tu proveedor? | Ruka.ai",
    canonical: `${siteOrigin}/empieza/que-subio`,
    h1: "¿Qué producto te subió de precio tu proveedor?",
  },
];

const internalRoutes = JSON.parse(await readFile(path.join(projectRoot, "src/content/internalRouteSeo.json"), "utf8"));
for (const [routePath, metadata] of Object.entries(internalRoutes)) {
  noIndexRoutes.push({ path: routePath, title: metadata.title, canonical: `${siteOrigin}${routePath}`, h1: metadata.heading });
}

const failures = [];
let assertions = 0;

function assert(condition, message) {
  assertions += 1;
  if (!condition) failures.push(message);
}

function routeFile(routePath) {
  return routePath === "/"
    ? path.join(projectRoot, "dist", "index.html")
    : path.join(projectRoot, "dist", routePath.slice(1), "index.html");
}

function getTagAttribute(html, selectorAttribute, selectorValue, targetAttribute) {
  const tags = html.match(/<(?:meta|link)\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const attributes = Object.fromEntries(
      [...tag.matchAll(/([:\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map((match) => [
        match[1].toLowerCase(),
        match[2] ?? match[3] ?? "",
      ]),
    );
    if (attributes[selectorAttribute] === selectorValue) return attributes[targetAttribute];
  }
  return undefined;
}

function getTagAttributes(html, selectorAttribute, selectorValue) {
  const tags = html.match(/<(?:meta|link)\b[^>]*>/gi) ?? [];
  return tags.flatMap((tag) => {
    const attributes = Object.fromEntries(
      [...tag.matchAll(/([:\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map((match) => [
        match[1].toLowerCase(),
        match[2] ?? match[3] ?? "",
      ]),
    );
    return attributes[selectorAttribute] === selectorValue ? [attributes] : [];
  });
}

function textContent(markup) {
  return markup
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function collectSchemaTypes(value, output = []) {
  if (!value || typeof value !== "object") return output;
  if (Array.isArray(value)) {
    value.forEach((item) => collectSchemaTypes(item, output));
    return output;
  }
  if (typeof value["@type"] === "string") output.push(value["@type"]);
  Object.values(value).forEach((item) => collectSchemaTypes(item, output));
  return output;
}

function countSchemaType(value, expectedType) {
  if (!value || typeof value !== "object") return 0;
  if (Array.isArray(value)) {
    return value.reduce((total, item) => total + countSchemaType(item, expectedType), 0);
  }
  return (
    (value["@type"] === expectedType ? 1 : 0) +
    Object.values(value).reduce((total, item) => total + countSchemaType(item, expectedType), 0)
  );
}

function parseSchema(html, routePath) {
  const blocks = [
    ...html.matchAll(
      /<script[^>]*type=(?:"application\/ld\+json"|'application\/ld\+json')[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ];
  const values = [];
  for (const block of blocks) {
    try {
      values.push(JSON.parse(block[1]));
    } catch (error) {
      assert(false, `${routePath}: JSON-LD inválido (${error.message})`);
    }
  }
  return {
    values,
    types: [...new Set(values.flatMap((value) => collectSchemaTypes(value)))],
  };
}

async function validateRoute(route, { noIndex = false } = {}) {
  const html = await readFile(routeFile(route.path), "utf8");
  const title = textContent(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const description = getTagAttribute(html, "name", "description", "content");
  const canonical = getTagAttribute(html, "rel", "canonical", "href");
  const ogUrl = getTagAttribute(html, "property", "og:url", "content");
  const ogImage = getTagAttribute(html, "property", "og:image", "content");
  const ogImageAlt = getTagAttribute(html, "property", "og:image:alt", "content");
  const twitterImage = getTagAttribute(html, "name", "twitter:image", "content");
  const twitterImageAlt = getTagAttribute(html, "name", "twitter:image:alt", "content");
  const robots = getTagAttribute(html, "name", "robots", "content") ?? "";
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1 = h1Matches.map((match) => textContent(match[1]));
  const schema = parseSchema(html, route.path);
  const titleCount = (html.match(/<title\b[^>]*>/gi) ?? []).length;
  const descriptionTags = getTagAttributes(html, "name", "description");
  const canonicalTags = getTagAttributes(html, "rel", "canonical");
  const ogImageWidth = getTagAttribute(html, "property", "og:image:width", "content");
  const ogImageHeight = getTagAttribute(html, "property", "og:image:height", "content");
  const googlebot = getTagAttribute(html, "name", "googlebot", "content") ?? "";

  assert(title === route.title, `${route.path}: title inesperado (${title})`);
  assert(titleCount === 1, `${route.path}: esperaba exactamente un title y encontré ${titleCount}`);
  assert(canonicalTags.length === 1, `${route.path}: esperaba exactamente un canonical y encontré ${canonicalTags.length}`);
  assert(canonical === route.canonical, `${route.path}: canonical inesperado (${canonical})`);
  assert(h1Matches.length === 1, `${route.path}: esperaba exactamente un H1 y encontré ${h1Matches.length}`);
  assert(h1[0] === route.h1, `${route.path}: H1 inesperado (${h1[0]})`);
  assert(!html.includes('name="keywords"'), `${route.path}: todavía contiene meta keywords`);
  assert(!html.includes('"aggregateRating"'), `${route.path}: contiene aggregateRating no verificable`);
  assert(!/<div id="root"><\/div>/.test(html), `${route.path}: root SSR está vacío`);

  if (noIndex) {
    assert(robots.includes("noindex"), `${route.path}: la ruta debe ser noindex`);
  } else {
    assert(descriptionTags.length === 1, `${route.path}: esperaba exactamente una description y encontré ${descriptionTags.length}`);
    assert(Boolean(description), `${route.path}: falta meta description`);
    assert(title.length >= 20 && title.length <= 65, `${route.path}: title fuera del rango útil de 20-65 caracteres (${title.length})`);
    assert(description.length >= 90 && description.length <= 170, `${route.path}: description fuera del rango útil de 90-170 caracteres (${description.length})`);
    assert(ogUrl === route.canonical, `${route.path}: og:url no coincide con canonical (${ogUrl})`);
    assert(robots.includes("max-image-preview:large"), `${route.path}: robots no habilita previews grandes`);
    assert(googlebot.includes("max-image-preview:large"), `${route.path}: googlebot no habilita previews grandes`);
    assert(Boolean(ogImage), `${route.path}: falta og:image`);
    assert(twitterImage === ogImage, `${route.path}: twitter:image no coincide con og:image`);
    assert(Boolean(ogImageAlt), `${route.path}: falta og:image:alt`);
    assert(Boolean(twitterImageAlt), `${route.path}: falta twitter:image:alt`);
    assert(ogImageWidth === "1200", `${route.path}: og:image:width debe ser 1200 (${ogImageWidth})`);
    assert(ogImageHeight === "630", `${route.path}: og:image:height debe ser 630 (${ogImageHeight})`);
    assert(!robots.includes("noindex"), `${route.path}: ruta pública marcada noindex`);

    if (ogImage?.startsWith(siteOrigin)) {
      const imagePath = path.join(projectRoot, "dist", new URL(ogImage).pathname.slice(1));
      try {
        const image = await readFile(imagePath);
        assert(image.subarray(1, 4).toString("ascii") === "PNG", `${route.path}: og:image no es un PNG válido`);
        assert(image.readUInt32BE(16) === 1200, `${route.path}: ancho real de og:image no es 1200`);
        assert(image.readUInt32BE(20) === 630, `${route.path}: alto real de og:image no es 630`);
      } catch (error) {
        assert(false, `${route.path}: og:image no existe en el build (${error.message})`);
      }
    }
  }

  if (route.ogImage) {
    assert(ogImage === route.ogImage, `${route.path}: og:image inesperada (${ogImage})`);
    assert(twitterImage === route.ogImage, `${route.path}: twitter:image inesperada (${twitterImage})`);
    const imageIdentity = route.imageAltIncludes ?? "Ruka One";
    assert(ogImageAlt?.includes(imageIdentity), `${route.path}: og:image:alt no identifica ${imageIdentity}`);
    assert(twitterImageAlt?.includes(imageIdentity), `${route.path}: twitter:image:alt no identifica ${imageIdentity}`);
  }

  for (const expectedType of route.schema ?? []) {
    assert(schema.types.includes(expectedType), `${route.path}: falta schema ${expectedType}`);
  }

  if (!noIndex) {
    const graph = schema.values.flatMap((value) => value["@graph"] ?? [value]);
    const page = graph.find((value) => ["WebPage", "AboutPage", "CollectionPage"].includes(value?.["@type"]));
    assert(Boolean(page?.primaryImageOfPage), `${route.path}: la página no enlaza primaryImageOfPage en schema`);
    if (route.path === "/") {
      const software = graph.find((value) => value?.["@type"] === "SoftwareApplication");
      const offers = [software?.offers ?? []].flat();
      assert(offers.length > 0 && offers.every((offer) => offer?.["@type"] === "Offer" && offer.priceCurrency === "CLP" && Number.isFinite(offer.price)), "/: SoftwareApplication no declara sus planes con precio en CLP");
      assert(!page?.breadcrumb, "/: la portada no debe declarar una ruta de navegación");
    } else {
      assert(Boolean(page?.breadcrumb), `${route.path}: la página no enlaza BreadcrumbList en schema`);
    }
    if (route.articleImage) {
      assert(page?.primaryImageOfPage?.contentUrl === route.articleImage, `${route.path}: schema no apunta a su captura real`);
      assert(html.includes(`src="${new URL(route.articleImage).pathname}"`), `${route.path}: la captura del schema no aparece en el artículo`);
    }
  }

  if (route.schema?.includes("FAQPage")) {
    const visibleText = bodyText(html);
    const graph = schema.values.flatMap((value) => value["@graph"] ?? [value]);
    const faqPage = graph
      .find((value) => value?.["@type"] === "FAQPage");
    const page = graph.find((value) => ["WebPage", "AboutPage", "CollectionPage"].includes(value?.["@type"]));
    assert(Boolean(faqPage?.mainEntity?.length), `${route.path}: FAQPage no contiene preguntas`);
    assert(page?.hasPart?.["@id"] === faqPage?.["@id"], `${route.path}: WebPage no enlaza su FAQPage`);
    for (const question of faqPage?.mainEntity ?? []) {
      assert(visibleText.includes(normalizeText(question.name)), `${route.path}: pregunta FAQ ausente del HTML inicial (${question.name})`);
      assert(visibleText.includes(normalizeText(question.acceptedAnswer?.text ?? "")), `${route.path}: respuesta FAQ ausente del HTML inicial (${question.name})`);
    }
  }

  return { html, title, canonical, h1: h1[0], schema };
}

for (const route of routes) await validateRoute(route);
for (const route of noIndexRoutes) await validateRoute(route, { noIndex: true });

const homeHtml = await readFile(routeFile("/"), "utf8");
const homeSchemas = parseSchema(homeHtml, "/").values;
const faqSchema = homeSchemas
  .flatMap((schema) => schema["@graph"] ?? [schema])
  .find((schema) => schema?.["@type"] === "FAQPage");
assert(faqSchema?.mainEntity?.length === 10, `/: FAQPage debe contener 10 preguntas y contiene ${faqSchema?.mainEntity?.length ?? 0}`);
for (const question of faqSchema?.mainEntity ?? []) {
  assert(bodyText(homeHtml).includes(normalizeText(question.name)), `/: pregunta FAQ ausente del HTML visible: ${question.name}`);
  assert(bodyText(homeHtml).includes(normalizeText(question.acceptedAnswer?.text ?? "")), `/: respuesta FAQ ausente del HTML visible: ${question.name}`);
}
assert(homeHtml.includes('href="/one"'), "/: falta enlace HTML crawleable hacia /one");
assert(homeHtml.includes("Ver Ruka One"), "/: falta copy contextual del enlace hacia Ruka One");
for (const href of [
  "/productos/registro-de-compras",
  "/productos/conciliacion-automatica",
  "/productos/cuentas-por-pagar",
  "/productos/panel-control",
  "/productos/stock",
  "/integraciones",
  "/#precios",
  "/register",
]) {
  assert(homeHtml.includes(`href="${href}"`), `/: falta enlace HTML crawleable hacia ${href}`);
}
assert(
  homeHtml.includes("Con Ruka One partimos desde un proceso propio de tu empresa y trabajamos contigo para llevarlo a operar sobre tus sistemas y reglas."),
  "/: falta el posicionamiento contextual actualizado de Ruka One",
);

for (const routePath of [
  "/productos/registro-de-compras",
  "/productos/conciliacion-automatica",
  "/productos/cuentas-por-pagar",
  "/productos/panel-control",
  "/productos/stock",
]) {
  const html = await readFile(routeFile(routePath), "utf8");
  const graph = parseSchema(html, routePath).values.flatMap((schema) => schema["@graph"] ?? [schema]);
  const service = graph.find((entity) => entity?.["@type"] === "Service");
  const webpage = graph.find((entity) => entity?.["@type"] === "WebPage");
  assert(service?.provider?.["@id"] === `${siteOrigin}/#organization`, `${routePath}: Service no referencia a Ruka como provider`);
  assert(service?.areaServed?.identifier === "CL", `${routePath}: Service no declara Chile como área de servicio`);
  assert(webpage?.mainEntity?.["@id"] === service?.["@id"], `${routePath}: WebPage no enlaza el Service como entidad principal`);
}

const integrationsHtml = await readFile(routeFile("/integraciones"), "utf8");
const integrationsGraph = parseSchema(integrationsHtml, "/integraciones").values.flatMap((schema) => schema["@graph"] ?? [schema]);
const integrationsList = integrationsGraph.find((entity) => entity?.["@type"] === "ItemList");
assert(integrationsList?.numberOfItems === 23, `/integraciones: ItemList declara ${integrationsList?.numberOfItems ?? 0} sistemas y fuentes, esperaba 23`);
assert(integrationsList?.itemListElement?.length === 23, "/integraciones: ItemList no contiene todo el catálogo visible");

const purchaseRegistrationHtml = await readFile(routeFile("/productos/registro-de-compras"), "utf8");
for (const requiredText of [
  "Producto en acción",
  "Mira cómo se registra una compra.",
  "Todas las facturas, en una sola bandeja.",
  "Recepción pendiente",
  "Decisión de recepción",
  "Evidencia y cantidades",
  "Pago protegido",
]) {
  assert(
    purchaseRegistrationHtml.includes(requiredText),
    `/productos/registro-de-compras: falta contenido del recorrido de producto (${requiredText})`,
  );
}
for (const imagePath of [
  "/assets/registro-compras/facturas-en-bandeja.webp",
  "/assets/registro-compras/factura-pendiente-recepcion.webp",
  "/assets/registro-compras/seleccion-recepcion.webp",
  "/assets/registro-compras/registro-diferencias.webp",
  "/assets/registro-compras/bloqueo-pago.webp",
]) {
  await access(path.join(projectRoot, "dist", imagePath.slice(1)));
}
assert(
  purchaseRegistrationHtml.includes('src="/assets/registro-compras/facturas-en-bandeja.webp"'),
  "/productos/registro-de-compras: la primera captura debe estar en el HTML inicial",
);

const oneHtml = await readFile(routeFile("/one"), "utf8");
const oneVisibleText = textContent(oneHtml);
assert(!oneHtml.includes("Ruka Works"), "/one: todavía contiene la marca pública Ruka Works");
assert(!oneHtml.includes(`${siteOrigin}/works`), "/one: todavía referencia la URL legacy /works");
assert(/<html\b[^>]*lang="es-CL"/i.test(oneHtml), "/one: html lang debe ser es-CL");
assert(getTagAttribute(oneHtml, "property", "og:title", "content") === oneTitle, "/one: og:title inesperado");
assert(getTagAttribute(oneHtml, "property", "og:description", "content") === oneDescription, "/one: og:description inesperada");
assert(getTagAttribute(oneHtml, "property", "og:locale", "content") === "es_CL", "/one: og:locale debe ser es_CL");
for (const [kind, alt] of [["og", getTagAttribute(oneHtml, "property", "og:image:alt", "content")], ["twitter", getTagAttribute(oneHtml, "name", "twitter:image:alt", "content")]]) {
  assert(alt?.includes("Ruka One") && alt.includes("un campo de miles de tareas") && alt.includes("un resultado") && !/decisi[oó]n/i.test(alt ?? ""), `/one: ${kind}:image:alt debe describir el campo y el resultado de la imagen real`);
}
// Back office stays a relevant secondary intent, not the whole category.
assert(oneDescription.includes("back office") && !oneTitle.toLowerCase().includes("back office"), "/one: back office debe quedar como intención secundaria");
assert(getTagAttribute(oneHtml, "property", "og:site_name", "content") === "Ruka.ai", "/one: og:site_name debe ser Ruka.ai");
assert(getTagAttribute(oneHtml, "name", "googlebot", "content")?.includes("max-image-preview:large"), "/one: falta directiva Googlebot de preview grande");
for (const requiredText of [
  oneH1,
  "Ruka One asume procesos completos de tu empresa.",
  "El trabajo que nadie ve",
  "Menos herramientas que administrar. Más trabajo hecho.",
  "Que el proceso funcione",
  "Tener herramientas no es lo mismo que tener el trabajo hecho.",
  "Así tu proceso empieza a funcionar.",
  "Cada caso empieza con un compromiso por escrito.",
  "Cada área tiene algo que hoy se queda pendiente.",
  "Ejemplo ilustrativo",
  "La IA es el medio. El trabajo hecho y su impacto son el producto.",
  "Que la inversión se justifique.",
  "ROI = (beneficio atribuible − costo total) ÷ costo total",
  "Ruka One se construye sobre la misma base tecnológica con la que Ruka procesa millones de registros operativos para cientos de empresas.",
  "¿Qué es Ruka One?",
  "¿Cuál es la diferencia entre Ruka y Ruka One?",
  "¿Necesito saber qué tecnología usar?",
]) {
  assert(oneVisibleText.includes(requiredText), `/one: falta contenido esencial prerenderizado (${requiredText})`);
}
// Value leads the H1; search intent lives in title, meta, lead, FAQ and schema, without stuffing.
assert(oneH1 !== oneTitle && !/agente/i.test(oneH1), "/one: el H1 debe hablar del valor y no repetir el title SEO");
for (const term of ["agentes de IA", "automatización", "a medida", "ventas", "atención", "operaciones", "finanzas", "back office"]) {
  assert(oneVisibleText.toLowerCase().includes(term.toLowerCase()), `/one: falta vocabulario de búsqueda en contenido indexable (${term})`);
}
const oneReadableText = textContent(oneHtml.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "));
const oneAgentMentions = (oneReadableText.match(/\bagentes?\b/gi) ?? []).length;
assert(oneAgentMentions >= 2 && oneAgentMentions <= 6, `/one: «agentes» aparece ${oneAgentMentions} veces en el contenido visible; debe estar presente sin protagonizar cada bloque`);
// "Cómo ocurre" is a visual chapter: four beats and no paragraph-length steps.
const howMatch = oneHtml.match(/<section[^>]*id="como-funciona"[\s\S]*?<\/section>/);
const howBody = textContent((howMatch?.[0] ?? "").replace(/<h2[\s\S]*?<\/h2>/, "").replace(/<p class="one-eyebrow[\s\S]*?<\/p>/, ""));
const howWords = howBody.split(/\s+/).filter((word) => /[\p{L}]/u.test(word)).length;
assert(howMatch && howWords > 0 && howWords <= 60, `/one: «Cómo ocurre» debe resolverse con ≤ 60 palabras visibles y tiene ${howWords}`);
for (const forbiddenText of [
  "Vemos contigo si Ruka puede ayudar.",
  "vemos si Ruka puede ayudar",
  "si tiene sentido que Ruka",
  "Ruka los convierte",
  "Ruka One convierte",
  "Solicitud recibida",
  "Aplicando regla",
  "Hay procesos que no viven en ningún sistema.",
  // The previous thesis: human decisions as the value proposition and back office as the whole category.
  "operado por Ruka",
  "Back office operado",
  "La última palabra",
  "La última fila no cambia",
  "¿Quién decide?",
  "Las decisiones siguen siendo tuyas",
  "Tu equipo sigue decidiendo",
  "seguiría decidiendo tu equipo",
  "Una decisión. El resto lo operamos.",
  "Lo que decides tú",
  "No prometemos que nada falle",
  // The mechanism as the headline: agents are the means, not what the buyer gets.
  "Agentes de IA que hacen el trabajo.",
  "Ahí ponemos agentes a trabajar.",
  "Poner agentes a trabajar",
  "Lo que hacen los agentes",
  "De un problema concreto a trabajo en ejecución.",
  "De la primera respuesta a un cliente al cierre de mes.",
  "Usamos IA donde aporta y reglas, APIs o personas donde son más confiables. Y no es un desarrollo",
]) {
  assert(!oneVisibleText.includes(forbiddenText), `/one: conserva copy de posicionamiento débil (${forbiddenText})`);
}
assert(
  getTagAttribute(oneHtml, "name", "description", "content") ===
    oneDescription,
  "/one: meta description inesperada",
);
const oneSchemaValues = parseSchema(oneHtml, "/one").values.flatMap((schema) => schema["@graph"] ?? [schema]);
const oneService = oneSchemaValues.find((schema) => schema?.["@type"] === "Service");
assert(
  oneService?.serviceType === "Implementación de agentes de IA y automatización de procesos empresariales",
  "/one: serviceType no representa la implementación de agentes de IA y automatización de procesos",
);
assert(oneService?.name === "Ruka One", "/one: Service schema no usa el nombre Ruka One");
assert(oneService?.url === `${siteOrigin}/one`, "/one: Service schema tiene URL incorrecta");
assert(oneService?.description === oneServiceDescription, "/one: Service schema no explica correctamente el enfoque de Ruka One");
assert(oneService?.provider?.["@id"] === `${siteOrigin}/#organization`, "/one: Service schema no referencia a Ruka.ai como provider");
assert(oneService?.areaServed?.identifier === "CL", "/one: Service schema no declara Chile/CL");

const oneFaqSchema = oneSchemaValues.find((schema) => schema?.["@type"] === "FAQPage");
assert(oneFaqSchema?.mainEntity?.length === 9, `/one: FAQPage debe contener 9 preguntas y contiene ${oneFaqSchema?.mainEntity?.length ?? 0}`);
for (const question of oneFaqSchema?.mainEntity ?? []) {
  assert(oneVisibleText.includes(question.name), `/one: pregunta FAQ ausente del HTML visible: ${question.name}`);
  assert(oneVisibleText.includes(question.acceptedAnswer?.text), `/one: respuesta FAQ ausente del HTML visible: ${question.name}`);
}

const oneBreadcrumb = oneSchemaValues.find((schema) => schema?.["@type"] === "BreadcrumbList");
assert(oneBreadcrumb?.itemListElement?.length === 2, "/one: BreadcrumbList debe tener Ruka y Ruka One");
assert(oneBreadcrumb?.itemListElement?.[0]?.item === `${siteOrigin}/`, "/one: primer breadcrumb debe apuntar al home");
assert(oneBreadcrumb?.itemListElement?.[1]?.name === "Ruka One", "/one: segundo breadcrumb debe llamarse Ruka One");
assert(oneBreadcrumb?.itemListElement?.[1]?.item === `${siteOrigin}/one`, "/one: segundo breadcrumb debe apuntar a /one");

const oneContactHtml = await readFile(routeFile("/one/contacto"), "utf8");
const oneContactVisibleText = textContent(oneContactHtml);
assert(
  oneContactVisibleText.includes("Elige una hora y cuéntanos el problema o la oportunidad y qué resultado esperas. No necesitas saber qué tecnología hace falta: eso lo vemos juntos."),
  "/one/contacto: falta el posicionamiento final del formulario",
);
for (const forbiddenText of ["si Ruka puede ayudar", "si podemos ayudarte", "si tiene sentido", "evaluamos si", "seguiría decidiendo", "dejar de administrar"]) {
  assert(!oneContactVisibleText.toLowerCase().includes(forbiddenText.toLowerCase()), `/one/contacto: conserva lenguaje condicional débil (${forbiddenText})`);
}

const oneContentSource = await readFile(path.join(projectRoot, "src", "content", "oneContent.ts"), "utf8");
for (const requiredText of [
  "Una conversación exploratoria de 30 minutos: nos cuentas el problema o la oportunidad y exploramos cómo resolverlo.",
  "Llega con el proceso, el problema o la oportunidad tal como está hoy. Nosotros llegamos con preguntas.",
]) {
  assert(oneContentSource.includes(requiredText), `oneContent.ts: falta copy final del funnel (${requiredText})`);
}

const oneOgSvg = await readFile(path.join(projectRoot, "public", "ruka-one-og.svg"), "utf8");
assert(oneOgSvg.includes("RUKA ONE"), "ruka-one-og.svg: falta branding RUKA ONE");
assert(!oneOgSvg.includes("RUKA WORKS"), "ruka-one-og.svg: todavía contiene RUKA WORKS");
assert(oneOgSvg.includes("Partimos de tu proceso y trabajamos contigo"), "ruka-one-og.svg: conserva el posicionamiento anterior");
const oneOgPng = await readFile(path.join(projectRoot, "public", "ruka-one-og.png"));
assert(oneOgPng.subarray(1, 4).toString("ascii") === "PNG", "ruka-one-og.png: no es un PNG válido");
assert(oneOgPng.readUInt32BE(16) === 1200, `ruka-one-og.png: ancho inesperado (${oneOgPng.readUInt32BE(16)})`);
assert(oneOgPng.readUInt32BE(20) === 630, `ruka-one-og.png: alto inesperado (${oneOgPng.readUInt32BE(20)})`);

const aboutHtml = await readFile(routeFile("/about"), "utf8");
const aboutVisibleText = textContent(aboutHtml);
for (const requiredText of [
  "Los productos cambiaron. Nosotros seguimos juntos.",
  "Antes de saber construir una startup, ya estábamos construyendo una.",
  "En cuatro días, las ventas de Etiner llegaron a cero.",
  "Ruka apareció cuando dejamos de defender la idea que teníamos.",
  "Camilo Silva",
  "Enzo Zerega",
  "Lorenzo Verdugo",
  "Benjamín Vega",
]) {
  assert(aboutVisibleText.includes(requiredText), `/about: falta contenido esencial prerenderizado (${requiredText})`);
}
const aboutSchema = parseSchema(aboutHtml, "/about");
assert(
  aboutSchema.values.reduce((total, value) => total + countSchemaType(value, "Person"), 0) === 4,
  "/about: esperaba 4 entidades Person para fundadores",
);
assert(!aboutHtml.includes('style="opacity:0'), "/about: el contenido editorial SSR no debe quedar oculto sin JavaScript");

const robots = await readFile(path.join(projectRoot, "dist", "robots.txt"), "utf8");
for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot", "Applebot-Extended", "Amazonbot", "meta-externalagent"]) {
  assert(robots.includes(`User-agent: ${bot}`), `robots.txt: falta regla explícita para ${bot}`);
}
assert(robots.includes(`Sitemap: ${siteOrigin}/sitemap.xml`), "robots.txt: falta directiva Sitemap canónica");

const sitemap = await readFile(path.join(projectRoot, "dist", "sitemap.xml"), "utf8");
assert(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), "sitemap.xml: cabecera XML inválida");
for (const route of routes) {
  assert(sitemap.includes(`<loc>${route.canonical}</loc>`), `sitemap.xml: falta ${route.canonical}`);
  const expectedLastmod = pageModified[route.path] ?? route.lastmod;
  assert(
    sitemap.includes(`<loc>${route.canonical}</loc>\n    <lastmod>${expectedLastmod}</lastmod>`),
    `sitemap.xml: ${route.path} no refleja la fecha de esta iteración SEO`,
  );
}
for (const route of noIndexRoutes) {
  assert(!sitemap.includes(`<loc>${route.canonical}</loc>`), `sitemap.xml: incluye ruta noindex ${route.canonical}`);
}
assert(sitemap.includes(`<loc>${siteOrigin}/one</loc>`), "sitemap.xml: falta la URL canónica de Ruka One");
assert(!sitemap.includes(`${siteOrigin}/works`), "sitemap.xml: todavía contiene la ruta legacy /works");
assert(!sitemap.includes(`${siteOrigin}/one/contacto`), "sitemap.xml: incluye el funnel noindex /one/contacto");

const llms = await readFile(path.join(projectRoot, "dist", "llms.txt"), "utf8");
assert(llms.startsWith("# Ruka.ai"), "llms.txt: encabezado canónico ausente");
assert(llms.includes("## Páginas principales"), "llms.txt: falta guía de páginas principales");
assert(llms.includes("## Citas y atribución"), "llms.txt: falta guía de citas y atribución");
assert(llms.includes(`[Ruka One](${siteOrigin}/one)`), "llms.txt: falta entrada canónica de Ruka One");
for (const routePath of [
  "/productos/registro-de-compras",
  "/productos/conciliacion-automatica",
  "/#precios",
  "/integraciones",
]) {
  assert(llms.includes(`${siteOrigin}${routePath}`), `llms.txt: falta guía de ${routePath}`);
}
assert(llms.includes("la forma de trabajar con Ruka cuando el punto de partida es un proceso específico de una empresa"), "llms.txt: la entrada de Ruka One no explica su punto de partida");
assert(!llms.includes("Ruka Works"), "llms.txt: todavía contiene la marca Ruka Works");
assert(!llms.toLowerCase().includes("high-ticket"), "llms.txt: contiene lenguaje interno high-ticket");
assert(llms.includes("## Guías del blog"), "llms.txt: falta la sección del blog");
for (const post of blogPosts) {
  assert(llms.includes(`${siteOrigin}/blog/${post.slug}`), `llms.txt: falta el artículo ${post.slug}`);
}

const blogIndexHtml = await readFile(routeFile("/blog"), "utf8");
for (const post of blogPosts) {
  assert(blogIndexHtml.includes(`href="/blog/${post.slug}"`), `/blog: falta enlace crawleable a ${post.slug}`);
  const articleHtml = await readFile(routeFile(`/blog/${post.slug}`), "utf8");
  assert(articleHtml.includes(post.intro[0]), `/blog/${post.slug}: el contenido no está prerenderizado`);
  assert(articleHtml.includes(`href="${post.relatedProduct.href}"`), `/blog/${post.slug}: falta enlace al producto relacionado`);
}

await access(path.join(projectRoot, "dist", "404.html"));
const notFound = await readFile(path.join(projectRoot, "dist", "404.html"), "utf8");
assert(notFound.includes("Página no encontrada"), "404.html: falta contenido de error real");
assert(!notFound.includes('<div id="root"></div>'), "404.html: no debe depender de un root SPA vacío");

const indexSource = await readFile(path.join(projectRoot, "index.html"), "utf8");
assert(!indexSource.includes("cdn.gpteng.co"), "index.html: todavía carga cdn.gpteng.co");
assert(indexSource.includes("https://www.googletagmanager.com"), "index.html: falta preconnect de Google Tag Manager");

const vercel = JSON.parse(await readFile(path.join(projectRoot, "vercel.json"), "utf8"));
const rewriteSources = new Set((vercel.rewrites ?? []).map((rewrite) => rewrite.source));
for (const route of [...routes, ...noIndexRoutes].filter((route) => route.path !== "/")) {
  const hasBlogWildcard = route.path.startsWith("/blog/") && rewriteSources.has("/blog/:slug");
  const hasSupplierWildcard = route.path.startsWith("/proveedores/") && rewriteSources.has("/proveedores/:slug");
  assert(rewriteSources.has(route.path) || hasBlogWildcard || hasSupplierWildcard, `vercel.json: falta rewrite explícito para ${route.path}`);
}
assert(
  !(vercel.rewrites ?? []).some((rewrite) => rewrite.source === "/(.*)" || rewrite.source === "/:path*"),
  "vercel.json: un catch-all SPA impediría devolver un 404 HTTP real",
);
assert(
  (vercel.redirects ?? []).some(
    (redirect) => redirect.source === "/v2/:path*" && redirect.destination === "/" && redirect.permanent === true,
  ),
  "vercel.json: falta redirect permanente /v2 → /",
);
assert(
  (vercel.redirects ?? []).some(
    (redirect) => redirect.source === "/v3/:path*" && redirect.destination === "/" && redirect.permanent === true,
  ),
  "vercel.json: falta redirect permanente /v3 → / (el landing nuevo vive en la raíz)",
);
assert(
  !(vercel.rewrites ?? []).some((rewrite) => rewrite.source.startsWith("/v3")),
  "vercel.json: /v3 no debe servirse como página 200",
);
assert(await access(path.join(projectRoot, "dist", "v3", "index.html")).then(() => false, () => true), "dist/v3/index.html no debe publicarse: /v3 redirige a /");
assert(
  (vercel.redirects ?? []).some(
    (redirect) => redirect.source === "/precios" && redirect.destination === "/#precios" && redirect.permanent === true,
  ),
  "vercel.json: falta redirect permanente /precios → /#precios",
);
assert(
  (vercel.redirects ?? []).some(
    (redirect) => redirect.source === "/works" && redirect.destination === "/one" && redirect.permanent === true,
  ),
  "vercel.json: falta redirect permanente /works → /one",
);
assert(
  (vercel.redirects ?? []).some(
    (redirect) => redirect.source === "/works/:path*" && redirect.destination === "/one/:path*" && redirect.permanent === true,
  ),
  "vercel.json: falta redirect permanente de rutas descendientes /works/* → /one/*",
);
assert(
  !(vercel.rewrites ?? []).some((rewrite) => rewrite.source.startsWith("/works")),
  "vercel.json: las rutas legacy /works no deben servirse como páginas 200",
);
const headerBySource = new Map((vercel.headers ?? []).map((entry) => [entry.source, entry.headers]));
const headerValue = (source, key) =>
  headerBySource.get(source)?.find((header) => header.key.toLowerCase() === key.toLowerCase())?.value;
for (const routePath of Object.keys(internalRoutes)) {
  const html = await readFile(routeFile(routePath), "utf8");
  assert(headerValue(routePath, "X-Robots-Tag")?.includes("noindex"), `${routePath}: falta noindex HTTP`);
  assert(!robots.includes(`Disallow: ${routePath}`), `${routePath}: el crawler debe poder leer noindex`);
  assert(getTagAttribute(html, "property", "og:url", "content") === `${siteOrigin}${routePath}`, `${routePath}: og:url debe ser propio`);
  assert(!html.includes("Agentes de IA que cuidan el margen de tu negocio"), `${routePath}: recibió contenido del home`);
  assert(!html.includes('type="application/ld+json"'), `${routePath}: no publicar schema comercial en una pantalla operativa`);
  for (const source of [routePath, `${routePath}/`]) {
    assert(vercel.rewrites.some((rule) => rule.source === source && rule.destination === `${routePath}/index.html`), `${source}: rewrite incorrecto`);
  }
}
// The new landing (src/content/v3/seoContract.json). Its rules do not name the route: when it moves to the root,
// `path` becomes "/" and `indexable` true in the contract, and the same assertions guard the home page.
const landing = JSON.parse(await readFile(path.join(projectRoot, "src/content/v3/seoContract.json"), "utf8"));
const landingHtml = await readFile(routeFile(landing.path), "utf8");
for (const failure of checkLanding(landingHtml, landing)) assert(false, `${landing.path}: ${failure}`);
for (const { question, answer } of landing.faq) assert(llms.includes(`**${question}** ${answer}`), `llms.txt: falta la respuesta publicada (${question})`);
assert(textContent(landingHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "") === landing.title, `${landing.path}: title distinto del contrato`);
assert(getTagAttribute(landingHtml, "name", "description", "content") === landing.description, `${landing.path}: description distinta del contrato`);
assert(landing.indexable || Object.hasOwn(internalRoutes, landing.path), `${landing.path}: una portada no indexable debe figurar en internalRouteSeo.json`);
assert(!landing.indexable || !Object.hasOwn(internalRoutes, landing.path), `${landing.path}: una portada indexable no puede figurar en internalRouteSeo.json`);
// Route styles and chunk linked in the head, and the manifest kept out of the published site.
const manifest = await readFile(path.join(projectRoot, ".prerender-manifest.json"), "utf8").then(JSON.parse, () => undefined);
assert(Boolean(manifest), "falta .prerender-manifest.json: compila con npm run build");
assert(await access(path.join(projectRoot, "dist", ".vite")).then(() => false, () => true), "dist/.vite no debe publicarse");
if (manifest) {
  let assets = { styles: [], scripts: [] };
  try {
    assets = routeAssets(manifest, landing.entry);
  } catch (error) {
    assert(false, `${landing.path}: ${error.message}`);
  }
  assert(assets.styles.length > 0, `${landing.path}: la ruta no declara hoja de estilos propia`);
  for (const failure of checkLandingHead(landingHtml, assets)) assert(false, `${landing.path}: ${failure}`);
  for (const file of [...assets.styles, ...assets.scripts]) {
    assert(await access(path.join(projectRoot, "dist", file)).then(() => true, () => false), `${landing.path}: el recurso enlazado no existe en dist: /${file}`);
  }
}
for (const source of ["/webinar", "/webinar/"]) {
  assert(vercel.rewrites.some((rule) => rule.source === source && rule.destination === "/api/webinar"), `${source}: debe servir el evento retirado con HTTP 410`);
}
assert(
  headerValue("/sitemap.xml", "Content-Type")?.startsWith("application/xml"),
  "vercel.json: sitemap.xml debe servirse como application/xml",
);
assert(
  headerValue("/robots.txt", "Content-Type")?.startsWith("text/plain"),
  "vercel.json: robots.txt debe servirse como text/plain",
);
assert(
  headerValue("/llms.txt", "Content-Type")?.startsWith("text/plain"),
  "vercel.json: llms.txt debe servirse como text/plain",
);
assert(
  headerValue("/one/contacto", "X-Robots-Tag") === "noindex, follow",
  "vercel.json: /one/contacto debe enviar X-Robots-Tag noindex, follow",
);

// Products and industries speak the landing's language: its chrome, the self-onboarding as the only action and
// never a scheduling form. The copy keeps the product's truth.
for (const routePath of [
  "/productos/registro-de-compras",
  "/productos/conciliacion-automatica",
  "/productos/cuentas-por-pagar",
  "/productos/panel-control",
  "/productos/stock",
  "/productos/facturacion-electronica",
  "/restaurantes",
  "/hoteles",
  "/retail",
]) {
  const html = await readFile(routeFile(routePath), "utf8");
  // The page's own content; the shared header and footer are checked once, with the landing.
  const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? "";
  const visible = textContent(main);
  assert(/class="v3-header"/.test(html) && /class="v3-footer/.test(html), `${routePath}: falta el header o footer de la landing`);
  assert(!/<form\b/i.test(html), `${routePath}: todavía tiene un formulario`);
  assert(!/href="\/register"/.test(main), `${routePath}: todavía enlaza al formulario de agendamiento`);
  assert(main.includes('href="https://onboarding.ruka.ai/selfonboarding'), `${routePath}: falta la acción hacia el self-onboarding`);
  for (const term of [/\bERP\b/, /Bsale|Nubox|Defontana/i, /rukafactura/i, /Agendar 30 min/]) {
    assert(!term.test(visible), `${routePath}: el texto visible contiene ${term}`);
  }
}

const appSource = await readFile(path.join(projectRoot, "src", "App.tsx"), "utf8");
assert(appSource.includes('path="/works/*"'), "App.tsx: falta compatibilidad client-side para /works/*");
assert(appSource.includes("search: location.search"), "App.tsx: redirect legacy no preserva query string");
assert(appSource.includes("hash: location.hash"), "App.tsx: redirect legacy no preserva hash");
for (const routePath of [
  "/productos/registro-de-compras",
  "/productos/conciliacion-automatica",
  "/integraciones",
]) {
  assert(appSource.includes(`path="${routePath}"`), `App.tsx: falta ruta ${routePath}`);
}
assert(appSource.includes('path="/blog"'), "App.tsx: falta ruta /blog");
assert(appSource.includes('path="/blog/:slug"'), "App.tsx: falta ruta dinámica de artículos");

await validateProcessDossierPdf();

if (failures.length) {
  console.error(`SEO/AEO validation failed: ${failures.length} of ${assertions} assertions failed.`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`SEO/AEO validation passed: ${assertions} assertions across ${routes.length + noIndexRoutes.length} prerendered routes.`);
console.log("Verified: route-specific HTML, unique metadata, social image integrity, H1s, linked JSON-LD entities, FAQ visibility, robots, sitemap, llms.txt and static 404.");
