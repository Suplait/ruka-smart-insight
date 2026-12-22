import organization from "@/content/organization.json";
import pageModified from "@/content/pageModified.json";
import * as faqContent from "@/content/v3/faq";
import { V3_OFFER, V3_PLANS } from "@/content/v3/portal";
import contract from "@/content/v3/seoContract.json";
import { createOrganizationSchema, createSoftwareSchema, createWebsiteSchema, organizationId, softwareId, websiteId } from "@/utils/structuredData";

/**
 * Metadata and structured data of the new landing, ready for the day it becomes the root.
 *
 * While the page lives at /v3 none of this is emitted: its title, description and noindex come from
 * internalRouteSeo.json, and a page that is not indexed publishes no JSON-LD. The swap is described in
 * docs/landing-v3-root-swap.md. Title, description and H1 are shared with scripts/validate-seo.mjs through
 * seoContract.json, so the validator and the page cannot drift apart.
 */

const origin = "https://www.ruka.ai";
const canonicalUrl = `${origin}/`;
const imageUrl = `${origin}/ruka-compras-costos-pagos-og.png`;

export const V3_SEO = {
  title: contract.title,
  description: contract.description,
  heading: contract.h1,
  canonicalUrl,
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  siteName: organization.name,
  locale: "es_CL",
  language: "es-CL",
  imageUrl,
  imageType: "image/png",
  imageWidth: 1200,
  imageHeight: 630,
  imageAlt: "Ruka: agentes de IA que cuidan el margen de tu negocio, sobre una factura de compra del SII",
  twitterCard: "summary_large_image",
  // The handle of the X profile listed in organization.json.
  twitterSite: `@${organization.sameAs.find((url) => url.startsWith("https://x.com/"))?.split("/").at(-1) ?? "ruka__ai"}`,
} as const;

export type V3FaqItem = { question: string; answer: string };

/**
 * The questions the page paints, read from faq.ts so the visible text and the FAQPage are one array.
 * Accepts `V3_FAQ` as `{ q, a }[]` or `{ question, answer }[]`; until that export exists, the approved wording of
 * seoContract.json stands in.
 */
export function v3FaqItems(source: unknown = (faqContent as Record<string, unknown>).V3_FAQ): V3FaqItem[] {
  if (!Array.isArray(source) || source.length === 0) return contract.faq;
  return source.map((item: { q?: string; a?: string; question?: string; answer?: string }) => ({
    question: item.question ?? item.q ?? "",
    answer: item.answer ?? item.a ?? "",
  }));
}

/** $99.990 and 1.200 as the page prints them; written out because Intl groups four-digit numbers differently per runtime. */
const thousands = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const FEATURES = [
  "Facturas de compra desde el SII",
  "Nómina de pagos a proveedores en el formato de tu banco",
  "Control de precios de compra",
  "Recepción de mercadería antes de pagar",
  "Insumos agrupados con IA",
  "Costos y márgenes por producto",
  "Ventas del SII y de tu punto de venta",
  "Facturación electrónica",
  "Inventario teórico",
];

/** One Offer per priced plan; the contact plan has no price and is never published as an Offer of 0. */
function planOffers() {
  return V3_PLANS.flatMap((plan) => {
    if (plan.netPrice === null || plan.monthlyDocumentCap === null) return [];
    return [
      {
        "@type": "Offer",
        "@id": `${canonicalUrl}#plan-${plan.code}`,
        name: `Plan ${plan.name}`,
        description: `Hasta ${thousands(plan.monthlyDocumentCap)} documentos de compra al mes. ${V3_OFFER} Después, $${thousands(plan.netPrice)} + IVA al mes.`,
        url: `${canonicalUrl}#precios`,
        price: plan.netPrice,
        priceCurrency: "CLP",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: plan.netPrice,
          priceCurrency: "CLP",
          valueAddedTaxIncluded: false,
          referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
        },
        seller: { "@id": organizationId },
      },
    ];
  });
}

/**
 * The single JSON-LD graph of the root: Organization, WebSite, SoftwareApplication with its three plans, WebPage and
 * FAQPage. Deterministic: the date comes from pageModified.json, never from the clock.
 */
export function buildV3Graph(faq: V3FaqItem[] = v3FaqItems(), dateModified: string = pageModified["/"]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      createOrganizationSchema(),
      // Google reads the site name from the home page.
      { ...createWebsiteSchema(), alternateName: "Ruka" },
      {
        ...createSoftwareSchema(V3_SEO.description),
        image: imageUrl,
        featureList: FEATURES,
        offers: planOffers(),
      },
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: V3_SEO.title,
        description: V3_SEO.description,
        inLanguage: V3_SEO.language,
        dateModified,
        isPartOf: { "@id": websiteId },
        about: { "@id": softwareId },
        mainEntity: { "@id": softwareId },
        publisher: { "@id": organizationId },
        hasPart: { "@id": `${canonicalUrl}#faq` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          "@id": `${canonicalUrl}#primaryimage`,
          url: imageUrl,
          contentUrl: imageUrl,
          width: V3_SEO.imageWidth,
          height: V3_SEO.imageHeight,
          caption: V3_SEO.imageAlt,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        inLanguage: V3_SEO.language,
        isPartOf: { "@id": `${canonicalUrl}#webpage` },
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
}
