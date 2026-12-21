import { JSDOM } from "jsdom";

// Structured data is not page content. Closed accordions/details are retained:
// their answers exist in HTML and can be disclosed by the reader.
export function bodyText(html) {
  const { document } = new JSDOM(html).window;
  document.querySelectorAll("script, style, template").forEach((node) => node.remove());
  return document.body.textContent.replace(/\s+/g, " ").trim();
}

export const normalizeText = (value) => value.replace(/\s+/g, " ").trim();

const invisible = 'script, style, template, noscript, [aria-hidden="true"], [inert]';

/**
 * Text a reader can reach, with a space wherever a tag was: adjacent elements never fuse into one token, and
 * decorative replicas (`aria-hidden`, `inert`) do not count. Content hidden with `data-state` + CSS stays, because
 * it is real content the reader can disclose.
 */
export function visibleText(html) {
  const { document } = new JSDOM(html).window;
  document.querySelectorAll(invisible).forEach((node) => node.remove());
  const walker = document.createTreeWalker(document.body, 4);
  const parts = [];
  while (walker.nextNode()) parts.push(walker.currentNode.nodeValue);
  return normalizeText(parts.join(" "));
}

/** Words of `visibleText`: tokens holding at least one letter, so prices, folios and bullets do not inflate it. */
export function visibleWordCount(html) {
  return visibleText(html).split(" ").filter((token) => /\p{L}/u.test(token)).length;
}
