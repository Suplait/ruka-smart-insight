import { Helmet } from "react-helmet";
import { socialPreview } from "@/utils/socialPreview";
import pageModified from "@/content/pageModified.json";
import acquisitionFaq from "@/content/acquisitionFaq.json";
import {
  createOrganizationSchema,
  createSoftwareSchema,
  createWebsiteSchema,
  softwareId,
  websiteId,
} from "@/utils/structuredData";

type AcquisitionSeoProps = {
  title: string;
  description: string;
  canonicalUrl: string;
  pageName: string;
  features: readonly string[];
  /** The questions the page shows; defaults to the shared acquisition FAQ. */
  faqs?: readonly { question: string; answer: string }[];
};

export function AcquisitionSeo({
  title,
  description,
  canonicalUrl,
  pageName,
  features,
  faqs = acquisitionFaq,
}: AcquisitionSeoProps) {
  const preview = socialPreview(new URL(canonicalUrl).pathname);
  const imageUrl = preview ? `https://www.ruka.ai${preview.image}` : "https://www.ruka.ai/ruka-agentes-ia-og.png";
  const imageAlt = preview?.alt ?? "Ruka, agentes IA para trabajo operativo";
  const webpageId = `${canonicalUrl}#webpage`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      createOrganizationSchema(),
      createWebsiteSchema(),
      {
        "@type": "WebPage",
        "@id": webpageId,
        url: canonicalUrl,
        name: pageName,
        description,
        dateModified: pageModified[new URL(canonicalUrl).pathname as keyof typeof pageModified],
        inLanguage: "es-CL",
        isPartOf: { "@id": websiteId },
        about: { "@id": softwareId },
        breadcrumb: { "@id": breadcrumbId },
        hasPart: { "@id": `${canonicalUrl}#faq` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          "@id": `${canonicalUrl}#primaryimage`,
          url: imageUrl,
          contentUrl: imageUrl,
          width: 1200,
          height: 630,
        },
      },
      {
        ...createSoftwareSchema(),
        featureList: features,
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ruka", item: "https://www.ruka.ai/" },
          { "@type": "ListItem", position: 2, name: pageName, item: canonicalUrl },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        isPartOf: { "@id": webpageId },
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <Helmet htmlAttributes={{ lang: "es-CL" }}>
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Ruka.ai" />
      <meta property="og:locale" content="es_CL" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:secure_url" content={imageUrl} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />

      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  );
}
