import { compact, escape, html, json, raw } from "./html.mjs";
import { ORIGIN, SECTION, dataPath } from "./facts.mjs";

/** The whole document: the frame of the site (header, footer, analytics) with the head and the body of one page. */
export const HEAD_MARK = "<!-- PRECIOS:HEAD -->";
export const BODY_MARK = "<!-- PRECIOS:BODY -->";

const image = (page) => `${ORIGIN}${page.image}`;

function structuredData(page, site) {
  const canonical = `${ORIGIN}${page.path}`;
  const trail = [{ name: "Ruka", path: "/" }, ...page.trail, { name: page.name, path: page.path }];
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...site,
      {
        "@type": page.type ?? "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: page.name,
        description: page.description,
        inLanguage: "es-CL",
        datePublished: page.published,
        dateModified: page.modified,
        isPartOf: { "@id": `${ORIGIN}/#website` },
        publisher: { "@id": `${ORIGIN}/#organization` },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
        primaryImageOfPage: { "@type": "ImageObject", url: image(page), width: 1200, height: 630, caption: page.imageAlt },
        isBasedOn: { "@id": `${ORIGIN}${dataPath}#dataset` },
        ...(page.main ? { mainEntity: { "@id": page.main["@id"] } } : {}),
      },
      ...(page.main ? [page.main] : []),
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: trail.map((step, index) => ({ "@type": "ListItem", position: index + 1, name: step.name, item: `${ORIGIN}${step.path}` })),
      },
      ...(page.questions?.length ? [{
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        isPartOf: { "@id": `${canonical}#webpage` },
        mainEntity: page.questions.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
      }] : []),
    ],
  };
}

function head(page, site) {
  const canonical = `${ORIGIN}${page.path}`;
  return html`<title>${page.title}</title>
<meta name="description" content="${page.description}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${canonical}">
<link rel="alternate" type="text/markdown" href="${ORIGIN}${page.path}.md">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ruka.ai">
<meta property="og:locale" content="es_CL">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${page.title}">
<meta property="og:description" content="${page.description}">
<meta property="og:image" content="${image(page)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${page.imageAlt}">
<meta property="og:updated_time" content="${page.modified}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${page.title}">
<meta name="twitter:description" content="${page.description}">
<meta name="twitter:image" content="${image(page)}">
<meta name="twitter:image:alt" content="${page.imageAlt}">
<script type="application/ld+json">${json(structuredData(page, site))}</script>`;
}

export const trailNav = (page) => html`<nav aria-label="Ruta de navegación" class="v3-mkt-trail"><ol>
<li><a href="/" class="v3-mkt-trail__link">Ruka</a></li>
${page.trail.map((step) => html`<li><a href="${step.path}" class="v3-mkt-trail__link">${step.name}</a></li>`)}
<li aria-current="page">${page.crumb ?? page.name}</li>
</ol></nav>`;

/** `template` is the frame written by the build; `site` the organization and website entities of every page. */
export function document_(template, page, site) {
  if (!template.includes(HEAD_MARK) || !template.includes(BODY_MARK)) throw new Error("La plantilla de precios no trae sus dos marcas");
  const body = html`<div class="v3-page pm"><div class="v3-container">${page.body}</div></div>${page.data ? html`<script type="application/json" id="pm-data">${json(page.data)}</script>` : ""}`;
  return template.replace(HEAD_MARK, () => compact(head(page, site))).replace(BODY_MARK, () => compact(body));
}

const ICONS = {
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  up: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
};
/** The icons of the site (Lucide) without its library. */
export const icon = (name, className = "") => raw(`<svg aria-hidden="true" focusable="false" class="${escape(`pm-icon ${className}`.trim())}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`);

const PORTAL = "https://onboarding.ruka.ai/selfonboarding?stage=explore&objective=prices";
/** «Empezar gratis», as in the rest of the site. The browser adds where the visit came from (src/prices/main.ts). */
export const cta = (location, { size = "", note = "" } = {}) => html`<div class="v3-cta-block v3-cta-block--stretch">
<a href="${PORTAL}" data-v3-cta data-cta="${location}" class="v3-btn${size ? ` v3-btn--${size}` : ""}">Empezar gratis${icon("right", "v3-btn__icon")}</a>
<p class="v3-offer"><strong>7 días gratis. Sin tarjeta.</strong></p>
${note ? html`<p class="v3-cta-block__note">${note}</p>` : ""}</div>`;

/** What Ruka does with prices. Same promise as SupplierPriceInvite and PriceIndex: change them together. */
export const offer = (location, title) => html`<section class="v3-next pm-offer" data-v3-section="precio_hoy_oferta" aria-labelledby="tus-facturas"><div>
<h2 id="tus-facturas" class="v3-h2">${title}</h2>
<p class="v3-body">Ruka trae tus facturas de los últimos 3 meses desde el SII y te muestra qué productos subieron sobre lo habitual.</p>
<p class="v3-hint">Para comparar producto por producto necesitas la clave del representante legal en el SII o un certificado digital.</p></div>
${cta(location)}</section>`;

/**
 * The CSV in exchange for an address. The form is complete by itself: without JavaScript it sends the address and the
 * answer is the file (api/prices/download.js). src/prices/download.ts keeps it all in the page and remembers the address.
 */
export const download = (page, file, label) => html`<details class="pm-csv" data-pm-csv data-clarity-mask="true"><summary class="v3-text-link">${icon("download")}${label}</summary>
<form method="post" action="/api/prices/download"><input type="hidden" name="file" value="${file}"><input type="hidden" name="page" value="${page.path}">
<label class="v3-label" for="pm-csv-email">Tu correo</label>
<div class="pm-csv__field"><input id="pm-csv-email" class="v3-input" name="email" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="nombre@tunegocio.cl" maxlength="254" required aria-describedby="pm-csv-problem pm-csv-note"><button type="submit" class="v3-btn">Descargar</button></div>
<p id="pm-csv-problem" class="v3-hint" data-tone="danger" role="alert"></p>
<p id="pm-csv-note" class="v3-hint">Es gratis. Al descargar aceptas que Ruka guarde tu correo y te escriba sobre estos precios y sobre Ruka. Puedes pedir que paremos cuando quieras. <a href="/privacy">Política de privacidad</a></p>
<div class="pm-csv__trap" aria-hidden="true"><label for="pm-csv-website">Deja este campo vacío</label><input id="pm-csv-website" name="website" tabindex="-1" autocomplete="off"></div></form>
<div role="status"></div></details>`;

export const source = (page, { file, label = "Descargar estos precios en CSV" }) => html`<section class="v3-block pm-source" aria-labelledby="fuente"><div>
<h2 id="fuente" class="v3-h3">De dónde salen estos precios.</h2>
<p class="v3-small">Del boletín diario de la Oficina de Estudios y Políticas Agrarias (ODEPA), del Ministerio de Agricultura. Son promedios del día en cada mercado, con IVA. Los cambios y comparaciones los calcula Ruka.</p>
<p class="pm-links"><a class="v3-text-link" href="${dataPath}">Cómo se calculan</a></p>${download(page, file, label)}</div>
<div><h3 class="v3-label" id="citar">Para citar esta página</h3>
<p class="pm-cite" id="pm-cite">${page.cite}</p>
<button type="button" class="v3-text-link pm-copy" data-copy="pm-cite" hidden>${icon("copy")}<span>Copiar cita</span></button></div></section>`;

export const disclosures = (questions, id = "preguntas") => html`<section id="${id}" class="v3-block pm-split" data-v3-section="precio_hoy_preguntas" aria-labelledby="${id}-titulo">
<h2 id="${id}-titulo" class="v3-h2">Preguntas frecuentes.</h2>
<div class="v3-disclosures">${questions.map(({ question, answer }, index) => html`<details class="v3-disclosure"${raw(index === 0 ? " open" : "")}><summary><h3>${question}</h3></summary><div class="v3-disclosure__body"><p>${answer}</p></div></details>`)}</div></section>`;

export { SECTION };
