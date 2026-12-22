import { ArrowRight, Clock3 } from "lucide-react";
import { BlogIndexSeo } from "@/components/blog/BlogSeo";
import { V3ButtonLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Badge, V3CardLink } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { blogPosts, featuredBlogPost } from "@/content/blog/posts";
import type { BlogPost } from "@/content/blog/types";

export default function BlogIndex() {
  const remainingPosts = blogPosts.filter((post) => post.slug !== featuredBlogPost.slug);

  return (
    <V3PageShell stickyAction={false} seo={<BlogIndexSeo />}>
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Blog" />}
            eyebrow="Ideas para operar mejor"
            title={
              <>
                Menos tareas. <em className="v3-accent">Más operación.</em>
              </>
            }
            lead="Guías prácticas para sacar trabajo manual de compras, finanzas y operaciones sin cambiar los sistemas que tu empresa ya usa."
          />

          <section aria-labelledby="featured-article">
            <V3CardLink to={`/blog/${featuredBlogPost.slug}`} className="!grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:!p-12">
              <div className="v3-shot !rounded-v3-md">
                <img src={featuredBlogPost.heroImage.src} alt={featuredBlogPost.heroImage.alt} width={featuredBlogPost.heroImage.width} height={featuredBlogPost.heroImage.height} className="h-auto w-full" style={{ objectPosition: featuredBlogPost.heroImage.position }} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-v3-muted">
                  <V3Badge>Destacado</V3Badge>
                  <span>{featuredBlogPost.category}</span>
                </div>
                <h2 id="featured-article" className="v3-h2 mt-5 !text-[clamp(1.75rem,2.6vw,2.5rem)]">
                  {featuredBlogPost.title}
                </h2>
                <p className="v3-body mt-4">{featuredBlogPost.excerpt}</p>
                <div className="mt-6 flex items-center justify-between gap-4 border-t border-v3-line pt-5">
                  <ArticleMeta post={featuredBlogPost} />
                  <ArrowRight className="h-5 w-5 shrink-0 text-v3-accent" aria-hidden="true" />
                </div>
              </div>
            </V3CardLink>
          </section>

          <section aria-labelledby="latest-guides" className="v3-block">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <div>
                <p className="v3-page-head__eyebrow">Biblioteca</p>
                <h2 id="latest-guides" className="v3-h2">Guías para llevar a la práctica</h2>
              </div>
              <a href="/rss.xml" className="v3-text-link">Seguir nuevas guías por RSS</a>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-6 lg:mt-10 lg:grid-cols-3">
              {remainingPosts.map((post) => (
                <ArticleCard key={post.slug} post={post} />
              ))}
            </div>
          </section>

          <section className="v3-next">
            <p className="v3-page-head__eyebrow">Tu operación</p>
            <h2 className="v3-h2">¿Qué trabajo sigue haciendo manualmente tu equipo?</h2>
            <p className="v3-body mt-4">Muéstranos el proceso. Te mostramos cómo podría operarlo Ruka.</p>
            <V3ButtonLink to="/register" className="mt-7">Agendar 30 min</V3ButtonLink>
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}

function ArticleCard({ post }: { post: BlogPost }) {
  return (
    <article>
      <V3CardLink to={`/blog/${post.slug}`} className="v3-card--flush !flex h-full flex-col">
        <div className="aspect-[1200/630] shrink-0 overflow-hidden bg-v3-fg">
          <img src={post.heroImage.src} alt="" loading="lazy" className="h-full w-full object-cover object-left-top" style={{ objectPosition: post.heroImage.position }} />
        </div>
        <div className="flex grow flex-col p-5 sm:p-6">
          <p className="text-sm font-semibold text-v3-accent">{post.category}</p>
          <h3 className="mt-2 text-balance text-xl font-semibold leading-snug tracking-tight text-v3-fg">{post.title}</h3>
          <p className="mb-6 mt-3 leading-7 text-v3-soft">{post.excerpt}</p>
          <div className="mt-auto flex items-center justify-between gap-4 border-t border-v3-line pt-4">
            <ArticleMeta post={post} />
            <ArrowRight className="h-[18px] w-[18px] shrink-0 text-v3-accent" aria-hidden="true" />
          </div>
        </div>
      </V3CardLink>
    </article>
  );
}

function ArticleMeta({ post }: { post: BlogPost }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-v3-muted">
      <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
      <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" aria-hidden="true" />{post.readingTimeMinutes} min</span>
    </div>
  );
}

const formatDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
};
