import { useEffect } from "react";
import { ArrowRight, Check, Clock3, Download, ExternalLink } from "lucide-react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { BlogPostSeo } from "@/components/blog/BlogSeo";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { getBlogPost, getRelatedBlogPosts } from "@/content/blog/posts";
import type { BlogPost, BlogSection } from "@/content/blog/types";
import { blogAuthor } from "@/content/blog/author";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure, V3Prose } from "@/components/v3/ds/V3Reading";
import { V3Card, V3CardLink } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { cn } from "@/lib/utils";

type BlogArticleProps = {
  post?: BlogPost;
};

export default function BlogArticle({ post: prerenderedPost }: BlogArticleProps) {
  const { slug = "" } = useParams();
  const post = prerenderedPost ?? getBlogPost(slug);
  const { hash } = useLocation();

  useEffect(() => {
    if (!post || !hash) return;
    let id: string;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    // On a direct URL or React Router navigation, the browser can process the
    // fragment before the article exists. Resolve it after the article mounts.
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [post, hash]);

  if (!post) return <Navigate to="/404" replace />;

  const relatedPosts = getRelatedBlogPosts(post);

  return (
    <V3PageShell
      stickyAction={false}
      seo={
        <>
          <BlogPostSeo post={post} />
          <ReadingProgress />
        </>
      }
    >
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            className="!mb-8 lg:!mb-12 [&_.v3-page-head__title]:!max-w-[24ch]"
            trail={
              <V3Trail
                parents={[
                  { label: "Ruka", to: "/" },
                  { label: "Blog", to: "/blog" },
                ]}
                current={post.category}
              />
            }
            eyebrow="Guía práctica"
            title={post.title}
            lead={post.excerpt}
          >
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-v3-muted">
              <a href={post.author.url} rel="author" className="inline-flex min-h-11 items-center font-semibold text-v3-fg underline decoration-v3-control underline-offset-4 hover:text-v3-accent">{post.author.name}</a>
              <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
              {post.dateModified !== post.datePublished && <span>Actualizada el <time dateTime={post.dateModified}>{formatDate(post.dateModified)}</time></span>}
              <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" aria-hidden="true" />{post.readingTimeMinutes} min de lectura</span>
            </div>
          </V3PageHead>

          <div className="grid gap-10 border-t border-v3-line pt-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16 lg:pt-12">
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <p className="text-sm font-semibold text-v3-fg">En esta guía</p>
                <nav aria-label="Contenido del artículo" className="mt-4">
                  {post.sections.map((section) => (
                    <a key={section.id} href={`#${section.id}`} className="v3-toc__link">
                      {section.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            <div className="min-w-0">
              <figure>
                <div className="v3-shot">
                  {post.heroImage.kind !== "diagram" && (
                    <div className="flex min-h-10 items-center gap-1.5 bg-v3-raise px-4 py-2" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-v3-line-strong" />
                      <span className="h-2.5 w-2.5 rounded-full bg-v3-line-strong" />
                      <span className="h-2.5 w-2.5 rounded-full bg-v3-line-strong" />
                      <span className="ml-auto text-xs font-medium text-v3-soft">Demo de Ruka · Datos de ejemplo</span>
                    </div>
                  )}
                  <a href={post.heroImage.src} target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen del artículo en una pestaña nueva" className="block focus-visible:!-outline-offset-2">
                    <img src={post.heroImage.src} alt={post.heroImage.alt} width={post.heroImage.width} height={post.heroImage.height} {...{ fetchpriority: "high" }} className="h-auto max-h-[650px] w-full object-contain" style={{ objectPosition: post.heroImage.position }} />
                  </a>
                </div>
                <figcaption className="mt-4 max-w-[68ch] text-sm leading-6 text-v3-muted">
                  {post.heroImage.caption ?? post.heroImage.alt}{" "}
                  <a href={post.heroImage.src} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap py-3 font-semibold text-v3-accent underline-offset-4 hover:underline">Ampliar imagen</a>
                </figcaption>
              </figure>

              <article className="mt-8 max-w-[46rem] lg:mt-12">
                <details className="v3-disclosure mb-8 border-b border-v3-line lg:hidden">
                  <summary>En esta guía</summary>
                  <nav aria-label="Contenido del artículo" className="pb-5">
                    {post.sections.map((section) => (
                      <a key={section.id} href={`#${section.id}`} className="v3-toc__link flex min-h-11 items-center">{section.title}</a>
                    ))}
                  </nav>
                </details>

                <V3Prose className="!text-v3-fg md:!text-lg md:!leading-[1.7]">
                  {post.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </V3Prose>

                <V3Card as="section" variant="panel" aria-labelledby="key-takeaways" className="mt-10">
                  <h2 id="key-takeaways" className="v3-h3">Lo esencial</h2>
                  <ul className="mt-5 grid gap-4">
                    {post.keyTakeaways.map((item) => (
                      <li key={item} className="flex gap-3 leading-7 text-v3-soft">
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-v3-wash text-v3-accent"><Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /></span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </V3Card>

                {post.sections.map((section) => (
                  <section key={section.id} id={section.id} className="mt-14 border-t border-v3-line pt-10 lg:mt-16 lg:pt-12">
                    <V3Prose>
                      <h2>{section.title}</h2>
                      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    </V3Prose>
                    {section.example && <SectionExample example={section.example} />}
                    {section.action && <SectionAction action={section.action} />}
                    {section.bullets?.length ? (
                      <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                        {section.bullets.map((bullet) => (
                          <li key={bullet} className="flex gap-3 leading-7 text-v3-soft">
                            <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-v3-accent" aria-hidden="true" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {section.callout ? (
                      <blockquote className="v3-callout mt-8 text-pretty !text-lg font-semibold !leading-7 !text-v3-fg sm:!p-6 sm:!text-xl sm:!leading-8">
                        {section.callout}
                      </blockquote>
                    ) : null}
                  </section>
                ))}

                <V3Card as="aside" aria-label="Sobre el autor" className="mt-14 flex flex-col items-start gap-5 sm:flex-row lg:mt-16">
                  <img src={blogAuthor.thumbnail} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 shrink-0 rounded-full object-cover" />
                  <div>
                    <a href={blogAuthor.url} rel="author" className="-my-2.5 inline-flex min-h-11 items-center text-lg font-semibold text-v3-fg underline decoration-v3-control underline-offset-4 hover:text-v3-accent">{blogAuthor.name}</a>
                    <p className="mt-1 text-sm font-medium text-v3-muted">{blogAuthor.role}</p>
                    <p className="mt-3 leading-7 text-v3-soft">{blogAuthor.bio}</p>
                    <a href={blogAuthor.linkedin} target="_blank" rel="noopener noreferrer" className="v3-text-link mt-2 text-sm">LinkedIn de Camilo <ExternalLink size={14} aria-hidden="true" /></a>
                  </div>
                </V3Card>

                <section aria-labelledby="article-faq" className="mt-14 lg:mt-20">
                  <p className="v3-page-head__eyebrow">Preguntas frecuentes</p>
                  <h2 id="article-faq" className="v3-h2">Antes de llevarlo a tu operación</h2>
                  <div className="v3-disclosures mt-8">
                    {post.faq.map((item, index) => (
                      <V3Disclosure key={item.question} summary={item.question} open={index === 0}>
                        <p>{item.answer}</p>
                      </V3Disclosure>
                    ))}
                  </div>
                </section>

                <aside className="v3-next">
                  <p className="v3-page-head__eyebrow">Producto relacionado</p>
                  <h2 className="v3-h2">{post.relatedProduct.title}</h2>
                  <p className="v3-body mt-4">{post.relatedProduct.description}</p>
                  <V3ButtonLink to={post.relatedProduct.href} className={cn("mt-7", wrapButton)}>{post.relatedProduct.label}</V3ButtonLink>
                </aside>

                <section aria-labelledby="sources" className="mt-14">
                  <h2 id="sources" className="v3-h3">Fuentes y páginas relacionadas</h2>
                  <ul className="mt-4 border-t border-v3-line">
                    {post.sources.map((source) => (
                      <li key={source.url} className="border-b border-v3-line">
                        <a href={source.url} className={sourceLink}>
                          {source.title}<ExternalLink className="h-4 w-4 shrink-0 text-v3-muted" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                    {post.relatedLinks.map((link) => (
                      <li key={link.href} className="border-b border-v3-line">
                        <Link to={link.href} className={sourceLink}>
                          {link.label}<ArrowRight className="h-4 w-4 shrink-0 text-v3-muted" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              </article>
            </div>
          </div>

          <section aria-labelledby="related-guides" className="v3-block">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <div>
                <p className="v3-page-head__eyebrow">Seguir leyendo</p>
                <h2 id="related-guides" className="v3-h2">Otras guías para tu operación</h2>
              </div>
              <V3TextLink to="/blog">Ver todas</V3TextLink>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-6">
              {relatedPosts.map((related) => (
                <V3CardLink key={related.slug} to={`/blog/${related.slug}`} className="!flex flex-col">
                  <p className="text-sm font-semibold text-v3-muted">{related.category}</p>
                  <h3 className="v3-h3 mt-3">{related.title}</h3>
                  <p className="mb-5 mt-3 leading-7 text-v3-soft">{related.excerpt}</p>
                  <span className="v3-text-link mt-auto">Leer guía <ArrowRight size={16} aria-hidden="true" /></span>
                </V3CardLink>
              ))}
            </div>
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}

/** Long labels wrap instead of pushing the phone sideways. */
const wrapButton = "max-w-full !whitespace-normal !py-3 !leading-tight";
const sourceLink = "flex min-h-12 items-center justify-between gap-4 py-3 leading-6 text-v3-soft hover:text-v3-accent";

/** The worked example of a section: what enters and what comes out, row by row. */
function SectionExample({ example }: { example: NonNullable<BlogSection["example"]> }) {
  return (
    <V3Card variant="panel" flush className="mt-8">
      <h3 className="px-5 py-4 text-lg font-semibold leading-snug sm:px-6">{example.title}</h3>
      <dl className="divide-y divide-v3-line border-y border-v3-line bg-v3-sunk">
        {example.rows.map((row) => (
          <div key={row.label} className="grid gap-1 px-5 py-4 text-[0.9375rem] leading-6 sm:grid-cols-[0.65fr_1fr_1fr] sm:gap-5 sm:px-6">
            <dt className="font-semibold text-v3-fg">{row.label}</dt>
            <dd className="text-v3-soft">{row.detail}</dd>
            <dd className="font-semibold text-v3-accent">{row.result}</dd>
          </div>
        ))}
      </dl>
      <p className="px-5 py-4 text-sm leading-6 text-v3-muted sm:px-6">{example.note}</p>
    </V3Card>
  );
}

function SectionAction({ action }: { action: NonNullable<BlogSection["action"]> }) {
  return (
    <div className="mt-7">
      <V3ButtonLink variant="ghost" to={action.href} download={action.download || undefined} reloadDocument={action.download} arrow={!action.download} className={wrapButton}>
        {action.label}
        {action.download ? <Download aria-hidden="true" size={18} className="shrink-0" /> : null}
      </V3ButtonLink>
    </div>
  );
}

const formatDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
};
