export type BlogImage = {
  kind?: "screenshot" | "diagram";
  src: string;
  /** Pixels of the file: they reserve its space, so the article does not jump when it loads. */
  width?: number;
  height?: number;
  alt: string;
  position?: string;
  caption?: string;
};

export type BlogSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
  example?: {
    title: string;
    rows: { label: string; detail: string; result: string }[];
    note: string;
  };
  action?: BlogLink;
};

export type BlogFaq = {
  question: string;
  answer: string;
};

export type BlogLink = {
  label: string;
  href: string;
  download?: boolean;
};

export type BlogSource = {
  title: string;
  url: string;
};

export type BlogPost = {
  slug: string;
  status: "published";
  featured?: boolean;
  category: string;
  title: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  datePublished: string;
  dateModified: string;
  readingTimeMinutes: number;
  targetQuery: string;
  subject: string;
  searchIntent: string;
  audience: string;
  heroImage: BlogImage;
  intro: string[];
  keyTakeaways: string[];
  sections: BlogSection[];
  faq: BlogFaq[];
  relatedProduct: BlogLink & {
    title: string;
    description: string;
  };
  relatedLinks: BlogLink[];
  sources: BlogSource[];
  author: {
    name: string;
    url: string;
  };
};
