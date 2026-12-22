export type CaseStudyMetric = { value: string; label: string; description: string };
export type CaseStudy = {
  slug: string;
  status: "published" | "draft";
  clientName: string;
  clientLegalName: string;
  industry: string;
  location: string;
  logoUrl?: string;
  title: string;
  subtitle: string;
  metaTitle: string;
  metaDescription: string;
  socialImage?: { src: string; alt: string };
  heroMetrics: readonly [CaseStudyMetric, CaseStudyMetric, CaseStudyMetric];
  challenge: { headline: string; paragraphs: readonly string[] };
  solution: { headline: string; paragraphs: readonly string[]; features: readonly string[] };
  testimonial: { quote: string; authorName: string; authorRole: string; avatarUrl?: string };
  results: { headline: string; items: readonly { title: string; detail: string }[] };
  /** Products and guides of the processes the story describes. */
  related: readonly { label: string; href: string }[];
  cta: { headline: string; buttonText: string; destination: "/register" };
  datePublished: string;
};
