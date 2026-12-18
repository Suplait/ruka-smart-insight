import { JSDOM } from "jsdom";
import { bodyText, normalizeText, visibleText, visibleWordCount } from "./seo-body-text.mjs";

/**
 * What the new landing must keep in its server HTML so the root does not lose what it ranks for.
 * One implementation for `validate-seo.mjs` (over dist) and for the vitest suites (over a server render).
 *
 * `contract` is src/content/v3/seoContract.json. The rules do not depend on the route: moving the landing to "/"
 * changes `contract.path` and `contract.indexable`, nothing here.
 *
 * Returns the list of failures, each a sentence; empty when the page complies.
 */
export function checkLanding(html, contract) {
  const failures = [];
  const check = (condition, message) => {
    if (!condition) failures.push(message);
  };
  const { document } = new JSDOM(html).window;
  const text = (node) => normalizeText(node?.textContent ?? "");
  const hrefs = (root) => [...root.querySelectorAll("a[href]")].map((link) => link.getAttribute("href"));

  // Headings.
  const h1 = [...document.querySelectorAll("h1")];
  check(h1.length === 1, `esperaba exactamente un <h1> y hay ${h1.length}`);
  // Tags become spaces, as validate-seo.mjs reads it: an accent <span> must leave a real space before it.
  const h1Text = normalizeText((h1[0]?.innerHTML ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " "));
  check(h1Text === contract.h1, `H1 inesperado: «${h1Text}» (esperado «${contract.h1}»)`);
  check(!h1[0]?.closest('[aria-hidden="true"], [inert]'), "el H1 está dentro de contenido oculto a lectores");
  check(document.querySelectorAll("main").length === 1, `esperaba exactamente un <main> y hay ${document.querySelectorAll("main").length}`);

  // Sections: id on a <section>, one H2 with the agreed wording, never hidden or sr-only.
  for (const { id, h2 } of contract.sections) {
    const section = document.getElementById(id);
    check(section?.tagName === "SECTION", `falta <section id="${id}">`);
    if (!section || h2 === undefined) continue;
    const headings = [...section.querySelectorAll("h2")].filter((node) => !node.closest('[aria-hidden="true"]'));
    if (h2 === null) {
      check(headings.length === 0, `#${id}: no debe llevar <h2> (hay ${headings.length})`);
      continue;
    }
    check(headings.length === 1, `#${id}: esperaba exactamente un <h2> y hay ${headings.length}`);
    check(headings.some((node) => text(node) === h2), `#${id}: H2 inesperado «${text(headings[0])}» (esperado «${h2}»)`);
    check(!headings.some((node) => /\bsr-only\b/.test(node.className)), `#${id}: el H2 no puede ser sr-only`);
  }
  const levels = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")]
    .filter((node) => !node.closest('[aria-hidden="true"]'))
    .map((node) => Number(node.tagName[1]));
  levels.forEach((level, index) => {
    if (index > 0) check(level - levels[index - 1] <= 1, `salto de nivel de encabezado: h${levels[index - 1]} → h${level}`);
  });

  // The six tasks: an H3 each, inside its panel and outside any button.
  const tasks = document.getElementById("tareas");
  for (const label of contract.taskHeadings) {
    const heading = [...(tasks?.querySelectorAll("h3") ?? [])].find((node) => text(node) === label);
    check(Boolean(heading), `#tareas: falta el <h3> «${label}»`);
    check(!heading?.closest("button, [hidden], [aria-hidden='true']"), `#tareas: el <h3> «${label}» está en un botón o en contenido oculto con hidden/aria-hidden`);
  }
  const clients = document.getElementById("clientes");
  for (const label of contract.clientHeadings) {
    check([...(clients?.querySelectorAll("h3") ?? [])].some((node) => text(node) === label), `#clientes: falta el <h3> «${label}»`);
  }

  // Text.
  const visible = visibleText(html);
  const words = visibleWordCount(html);
  check(words >= contract.minVisibleWords, `texto visible insuficiente: ${words} palabras (mínimo ${contract.minVisibleWords})`);
  const hero = document.getElementById("hero");
  check(hero ? visibleText(hero.outerHTML).includes(contract.subtitle) : false, "#hero: falta el subtítulo literal");
  check(hero ? visibleText(hero.outerHTML).includes(contract.offer) : false, `#hero: falta «${contract.offer}»`);
  check(hero ? hrefs(hero).every((href) => !href.startsWith("/")) : true, "#hero: no lleva enlaces internos");
  for (const required of contract.requiredText) check(visible.includes(required), `falta el texto visible «${required}»`);
  // The billers are named in the integrations map, as text.
  const integrations = document.getElementById("integraciones");
  const integrationsText = integrations ? visibleText(integrations.outerHTML) : "";
  for (const biller of contract.billers) check(integrationsText.includes(biller), `#integraciones: falta el facturador «${biller}» como texto`);
  for (const biller of contract.unnamedBillers) check(!new RegExp(`\\b${biller}\\b`).test(visible), `no se nombra «${biller}» en la portada`);
  check((visible.match(/Ruka/g) ?? []).length >= 6, "«Ruka» debe aparecer en H1, subtítulo, al menos 3 H2 o leads y el pie");

  // Wording that must not reach metadata, headings, copy or structured data.
  const structured = [...document.querySelectorAll('script[type="application/ld+json"]')].map((node) => node.textContent).join(" ");
  const meta = [document.title, document.querySelector('meta[name="description"]')?.getAttribute("content") ?? ""].join(" ");
  const audited = `${meta} ${visible} ${structured}`;
  for (const phrase of contract.forbidden) {
    const pattern = /^[A-Z]+$/.test(phrase) ? new RegExp(`\\b${phrase}\\b`) : new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    check(!pattern.test(audited), `cadena prohibida presente: «${phrase}»`);
  }
  const offers = audited.match(/7 días gratis[^<]{0,14}/g) ?? [];
  check(offers.every((offer) => offer.startsWith(contract.offer)), `variante de la oferta distinta de «${contract.offer}»: ${offers.find((offer) => !offer.startsWith(contract.offer))}`);

  // Links: the closed list of internal destinations, and the contextual ones in their section.
  const all = hrefs(document);
  for (const href of contract.internalHrefs) check(all.includes(href), `falta <a href="${href}">`);
  for (const { section, label, href } of contract.bodyLinks) {
    const root = document.getElementById(section);
    const found = [...(root?.querySelectorAll(`a[href="${href}"]`) ?? [])].some((link) => text(link) === label);
    check(found, `#${section}: falta el enlace «${label}» → ${href}`);
  }

  // Questions: <details><summary>question</summary>answer</details>, literal, the first one open.
  const questions = document.getElementById("preguntas");
  const details = [...(questions?.querySelectorAll("details") ?? [])];
  check(details.length === contract.faq.length, `#preguntas: esperaba ${contract.faq.length} <details> y hay ${details.length}`);
  check(details[0]?.hasAttribute("open") ?? false, "#preguntas: la primera pregunta debe venir abierta");
  check(!questions?.querySelector("summary h1, summary h2, summary h3, summary h4"), "#preguntas: el <summary> no lleva encabezado dentro");
  const readable = bodyText(html);
  contract.faq.forEach(({ question, answer }, index) => {
    const summary = details[index]?.querySelector("summary");
    check(text(summary) === question, `#preguntas: la pregunta ${index + 1} debe ser «${question}» (es «${text(summary)}»)`);
    check(text(details[index]).includes(answer), `#preguntas: la respuesta ${index + 1} no es literal («${question}»)`);
    check(readable.includes(answer), `respuesta ausente del HTML: «${question}»`);
  });

  // Delivery.
  check(!/style="[^"]*opacity:\s*0(?![.\d])/.test(html), 'hay bloques con style="opacity:0"');
  check(!/<canvas\b/.test(html), "hay un <canvas> en el HTML de servidor");
  check(!document.querySelector('input[type="password"]'), "hay un campo de contraseña");
  check([...document.querySelectorAll("img")].every((img) => img.hasAttribute("width") && img.hasAttribute("height")), "hay <img> sin width/height");

  // Indexing: under review it is never indexed nor marked up; at the root it is both.
  const robots = document.querySelector('meta[name="robots"]')?.getAttribute("content");
  if (robots !== undefined && robots !== null) {
    if (contract.indexable) {
      check(!robots.includes("noindex") && robots.includes("max-image-preview:large"), `robots debe permitir indexar (${robots})`);
      check(structured.length > 0, "falta el JSON-LD");
    } else {
      check(robots === "noindex, nofollow, noarchive", `robots debe ser «noindex, nofollow, noarchive» (${robots})`);
      check(structured.length === 0, "no se publica JSON-LD mientras la página sea noindex");
    }
  }

  return failures;
}

/** Head of a prerendered document: the route's own stylesheet and chunk, and one font preload. */
export function checkLandingHead(html, { styles, scripts }) {
  const failures = [];
  const globalStyle = html.search(/<link rel="stylesheet"[^>]*href="\/assets\/index-/);
  for (const file of styles) {
    const at = html.indexOf(`<link rel="stylesheet" crossorigin href="/${file}">`);
    if (at === -1) failures.push(`falta la hoja de estilos de la ruta: /${file}`);
    else if (globalStyle !== -1 && at < globalStyle) failures.push(`la hoja /${file} debe ir después de la global`);
  }
  const entry = scripts.at(-1);
  if (!new RegExp(`<link rel="modulepreload"[^>]*href="/${entry}"`).test(html)) failures.push(`falta el modulepreload del chunk de la ruta: /${entry}`);
  const fonts = html.match(/<link\b[^>]*rel="preload"[^>]*as="font"[^>]*>|<link\b[^>]*as="font"[^>]*rel="preload"[^>]*>/g) ?? [];
  if (fonts.length !== 1) failures.push(`esperaba exactamente un preload de fuente y hay ${fonts.length}`);
  return failures;
}
