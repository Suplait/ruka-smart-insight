import { Helmet } from "react-helmet";
import { V3_SEO, buildV3Graph } from "@/content/v3/seo";

/**
 * Head of the new landing once it is the root: indexable metadata, social card and the JSON-LD graph.
 * Not mounted while the page is under review at /v3 (see docs/landing-v3-root-swap.md).
 */
export function V3Seo() {
  return (
    <Helmet htmlAttributes={{ lang: V3_SEO.language }}>
      <title>{V3_SEO.title}</title>
      <meta name="description" content={V3_SEO.description} />
      <meta name="robots" content={V3_SEO.robots} />
      <meta name="googlebot" content={V3_SEO.robots} />
      <link rel="canonical" href={V3_SEO.canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={V3_SEO.siteName} />
      <meta property="og:locale" content={V3_SEO.locale} />
      <meta property="og:url" content={V3_SEO.canonicalUrl} />
      <meta property="og:title" content={V3_SEO.title} />
      <meta property="og:description" content={V3_SEO.description} />
      <meta property="og:image" content={V3_SEO.imageUrl} />
      <meta property="og:image:secure_url" content={V3_SEO.imageUrl} />
      <meta property="og:image:type" content={V3_SEO.imageType} />
      <meta property="og:image:width" content={String(V3_SEO.imageWidth)} />
      <meta property="og:image:height" content={String(V3_SEO.imageHeight)} />
      <meta property="og:image:alt" content={V3_SEO.imageAlt} />

      <meta name="twitter:card" content={V3_SEO.twitterCard} />
      <meta name="twitter:site" content={V3_SEO.twitterSite} />
      <meta name="twitter:title" content={V3_SEO.title} />
      <meta name="twitter:description" content={V3_SEO.description} />
      <meta name="twitter:image" content={V3_SEO.imageUrl} />
      <meta name="twitter:image:alt" content={V3_SEO.imageAlt} />

      <script type="application/ld+json">{JSON.stringify(buildV3Graph())}</script>
    </Helmet>
  );
}
