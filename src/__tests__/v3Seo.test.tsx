// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { Helmet } from "react-helmet";
import { StaticRouter } from "react-router-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bodyText } from "../../scripts/seo-body-text.mjs";
import { InternalRouteSeo } from "@/components/seo/InternalRouteSeo";
import { V3Seo } from "@/components/seo/V3Seo";
import internalRoutes from "@/content/internalRouteSeo.json";
import organization from "@/content/organization.json";
import { V3_FAQ } from "@/content/v3/faq";
import { V3_OFFER, V3_PLANS } from "@/content/v3/portal";
import { V3_SEO, buildV3Graph, v3FaqItems } from "@/content/v3/seo";
import contract from "@/content/v3/seoContract.json";
import { renderV3OnServer } from "./support/v3ServerRender";

afterEach(() => vi.useRealTimers());

// JSON-LD nodes are read as plain JSON.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = Record<string, any>;
const graph = () => buildV3Graph()["@graph"] as Node[];
const byType = (type: string) => graph().find((node) => node["@type"] === type) as Node;
const origin = "https://www.ruka.ai/";

describe("metadata of the new landing", () => {
  it("keeps the brand suffix and opens with the category", () => {
    expect(V3_SEO.title.length).toBeGreaterThanOrEqual(20);
    expect(V3_SEO.title.length).toBeLessThanOrEqual(65);
    expect(V3_SEO.title.endsWith("| Ruka.ai")).toBe(true);
    expect(V3_SEO.title.startsWith("Agentes de IA")).toBe(true);
  });

  it("describes the product and closes with the one offer", () => {
    expect(V3_SEO.description.length).toBeGreaterThanOrEqual(90);
    expect(V3_SEO.description.length).toBeLessThanOrEqual(170);
    expect(V3_SEO.description.endsWith(V3_OFFER)).toBe(true);
    expect(V3_OFFER).toBe(contract.offer);
  });

  it("is indexable at the root with large previews", () => {
    expect(V3_SEO.canonicalUrl).toBe(origin);
    expect(V3_SEO.robots).toBe("index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
    expect(V3_SEO.twitterSite).toBe("@ruka__ai");
    expect(V3_SEO.imageUrl).toBe("https://www.ruka.ai/ruka-compras-costos-pagos-og.png");
  });

  it("while under review, /v3 shows the same title, description and heading, and is not indexed", () => {
    const review = internalRoutes["/v3"];
    expect(review).toEqual({ title: V3_SEO.title, description: V3_SEO.description, heading: V3_SEO.heading });
    renderToString(<StaticRouter location="/v3"><InternalRouteSeo /></StaticRouter>);
    const head = Helmet.renderStatic();
    expect(head.meta.toString()).toContain('name="robots" content="noindex, nofollow, noarchive"');
    expect(head.link.toString()).toContain('rel="canonical" href="https://www.ruka.ai/v3"');
    expect(head.script.toString()).toBe("");
  });

  it("publishes no structured data and no indexable robots from the page itself while it is noindex", () => {
    const { head } = renderV3OnServer();
    if (contract.indexable) return;
    expect(head).not.toContain("application/ld+json");
    expect(head).not.toContain("max-image-preview");
  });
});

describe("head of the root, ready but not mounted", () => {
  const render = () => {
    renderToString(<V3Seo />);
    const head = Helmet.renderStatic();
    return { meta: head.meta.toString(), link: head.link.toString(), script: head.script.toString(), title: head.title.toString(), html: head.htmlAttributes.toString() };
  };

  it("emits canonical, robots, Open Graph and Twitter of the specification", () => {
    const head = render();
    expect(head.html).toContain('lang="es-CL"');
    expect(head.title).toContain(V3_SEO.title);
    expect(head.link).toContain(`rel="canonical" href="${origin}"`);
    expect(head.meta).toContain(`property="og:url" content="${origin}"`);
    expect(head.meta).toContain(`property="og:image" content="${V3_SEO.imageUrl}"`);
    expect(head.meta).toContain(`name="twitter:image" content="${V3_SEO.imageUrl}"`);
    expect(head.meta).toContain('property="og:image:width" content="1200"');
    expect(head.meta).toContain('property="og:image:height" content="630"');
    expect(head.meta).toContain('name="twitter:site" content="@ruka__ai"');
    expect(head.meta).toContain('property="og:locale" content="es_CL"');
    expect(head.meta).not.toContain("noindex");
    expect(head.meta).not.toContain('name="keywords"');
  });

  it("emits a single JSON-LD script equal to the builder's graph", () => {
    const scripts = render().script.match(/<script[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/g) ?? [];
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0].replace(/^<script[^>]*>|<\/script>$/g, ""))).toEqual(JSON.parse(JSON.stringify(buildV3Graph())));
  });

  it("is not mounted by the page or the app yet", () => {
    for (const file of ["src/pages/V3.tsx", "src/App.tsx", "src/entry-prerender-ssr.tsx"]) {
      expect(readFileSync(file, "utf8").includes("V3Seo") && !contract.indexable, file).toBe(false);
    }
  });

  it.runIf(existsSync("public/ruka-compras-costos-pagos-og.png"))("has a real 1200×630 PNG as social image", () => {
    const image = readFileSync("public/ruka-compras-costos-pagos-og.png");
    expect(image.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect(image.readUInt32BE(16)).toBe(1200);
    expect(image.readUInt32BE(20)).toBe(630);
    expect(image.byteLength).toBeLessThan(300 * 1024);
  });
});

describe("JSON-LD graph of the root", () => {
  it("holds the five entities with the ids the site already uses", () => {
    expect(graph().map((node) => node["@type"])).toEqual(["Organization", "WebSite", "SoftwareApplication", "WebPage", "FAQPage"]);
    expect(graph().map((node) => node["@id"])).toEqual([`${origin}#organization`, `${origin}#website`, `${origin}#software`, `${origin}#webpage`, `${origin}#faq`]);
    expect(byType("WebPage").primaryImageOfPage["@id"]).toBe(`${origin}#primaryimage`);
    expect(byType("Organization").sameAs).toEqual(organization.sameAs);
    expect(byType("Organization").address).toHaveLength(2);
  });

  it("links the entities to each other", () => {
    const page = byType("WebPage");
    expect(page.hasPart["@id"]).toBe(byType("FAQPage")["@id"]);
    expect(page.about["@id"]).toBe(byType("SoftwareApplication")["@id"]);
    expect(page.mainEntity["@id"]).toBe(byType("SoftwareApplication")["@id"]);
    expect(page.isPartOf["@id"]).toBe(byType("WebSite")["@id"]);
    expect(byType("FAQPage").isPartOf["@id"]).toBe(page["@id"]);
    expect(page.name).toBe(V3_SEO.title);
    expect(page.description).toBe(V3_SEO.description);
    expect(byType("SoftwareApplication").description).toBe(V3_SEO.description);
  });

  it("publishes one Offer per priced plan, with the portal's prices and caps", () => {
    const offers = byType("SoftwareApplication").offers as Node[];
    const priced = V3_PLANS.filter((plan) => plan.netPrice !== null);
    expect(offers).toHaveLength(3);
    expect(offers.map((offer) => offer.price)).toEqual(priced.map((plan) => plan.netPrice));
    expect(offers.map((offer) => offer["@id"])).toEqual([`${origin}#plan-start`, `${origin}#plan-core`, `${origin}#plan-scale`]);
    expect(offers.map((offer) => offer.description)).toEqual([
      "Hasta 200 documentos de compra al mes. 7 días gratis. Sin tarjeta. Después, $99.990 + IVA al mes.",
      "Hasta 500 documentos de compra al mes. 7 días gratis. Sin tarjeta. Después, $249.990 + IVA al mes.",
      "Hasta 1.200 documentos de compra al mes. 7 días gratis. Sin tarjeta. Después, $449.990 + IVA al mes.",
    ]);
    for (const offer of offers) {
      expect(offer.priceCurrency).toBe("CLP");
      expect(offer.price).toBeGreaterThan(0);
      expect(offer.url).toBe(`${origin}#precios`);
      expect(offer.priceSpecification.valueAddedTaxIncluded).toBe(false);
      expect(offer.seller["@id"]).toBe(`${origin}#organization`);
    }
  });

  it("claims nothing it cannot show: no ratings, reviews or breadcrumb", () => {
    const json = JSON.stringify(buildV3Graph());
    for (const key of ["aggregateRating", "review", "BreadcrumbList", "breadcrumb"]) expect(json).not.toContain(`"${key}"`);
    for (const phrase of contract.forbidden) expect(json).not.toMatch(/^[A-Z]+$/.test(phrase) ? new RegExp(`\\b${phrase}\\b`) : new RegExp(phrase, "i"));
    expect(json.match(/7 días gratis[^"]{0,14}/g)?.every((offer) => offer.startsWith(V3_OFFER))).toBe(true);
  });

  it("is the same on any day: the date comes from pageModified.json", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const first = JSON.stringify(buildV3Graph());
    vi.setSystemTime(new Date("2031-07-15T12:00:00Z"));
    expect(JSON.stringify(buildV3Graph())).toBe(first);
    expect(byType("WebPage").dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(byType("WebPage").dateModified).toBe(JSON.parse(readFileSync("src/content/pageModified.json", "utf8"))["/"]);
  });
});

describe("questions: one array for the page and for the FAQPage", () => {
  it("reads the questions the page paints", () => {
    expect(V3_FAQ.length).toBeGreaterThan(0);
    expect(v3FaqItems()).toEqual(V3_FAQ.map((item) => ({ question: item.q, answer: item.a })));
    expect(byType("FAQPage").mainEntity.map((item: Node) => item.name)).toEqual(V3_FAQ.map((item) => item.q));
  });

  it("accepts both shapes of the list", () => {
    expect(v3FaqItems([{ q: "a", a: "b" }])).toEqual([{ question: "a", answer: "b" }]);
    expect(v3FaqItems([{ question: "a", answer: "b" }])).toEqual([{ question: "a", answer: "b" }]);
  });

  it("holds the ten approved questions, opening with the definition of the product", () => {
    const items = v3FaqItems();
    expect(items).toHaveLength(10);
    expect(items[0].question).toBe("¿Qué es Ruka.ai?");
    expect(items[0].answer).toContain("Chile");
    expect(items.map((item) => item.question)).toEqual(contract.faq.map((item) => item.question));
  });

  it("keeps every answer literal, with the owner's decisions applied", () => {
    expect(v3FaqItems()).toEqual(contract.faq);
  });

  it("shows every question and answer of the FAQPage in the server HTML", () => {
    const text = bodyText(renderV3OnServer().document);
    const missing = byType("FAQPage").mainEntity.flatMap((item: Node) => [item.name, item.acceptedAnswer.text]).filter((value: string) => !text.includes(value.replace(/\s+/g, " ").trim()));
    expect(missing).toEqual([]);
  });

  it("shows the same prices and caps the Offers declare", () => {
    const text = bodyText(renderV3OnServer().document);
    for (const plan of V3_PLANS) {
      if (plan.netPrice === null || plan.monthlyDocumentCap === null) continue;
      const dotted = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      expect(text).toContain(`$${dotted(plan.netPrice)}`);
      expect(text).toContain(`hasta ${dotted(plan.monthlyDocumentCap)}`);
    }
  });
});
