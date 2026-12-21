import { ArrowDown, ArrowRight } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { CompanySection } from "@/components/company/CompanySection";
import { V3Badge, V3Card } from "@/components/v3/ds/V3Surface";
import { V3Eyebrow } from "@/components/v3/ui/V3Section";
import {
  storyChapters,
  type StoryBlock,
  type StoryChapter as StoryChapterType,
  type StoryImage as StoryImageType,
  type StoryMetric,
} from "@/content/aboutStory";
import { cn } from "@/lib/utils";
import { AboutReveal, EditorialImage } from "./AboutMotion";

const aspectClass = {
  portrait: "aspect-[4/5]",
  landscape: "aspect-[16/10]",
  wide: "aspect-video",
  natural: "h-auto",
} as const;

/** Documents are never cropped; photographs fill the frame their aspect asks for. */
const imageClass = (image: StoryImageType) =>
  image.presentation === "document" ? "h-auto object-contain" : cn("object-cover", aspectClass[image.aspect ?? "landscape"]);

const chapterName = (chapter: StoryChapterType) => chapter.eyebrow.split(" · ")[1];

/** The same name in sentence case, for the index. */
const chapterLabel = (chapter: StoryChapterType) => {
  const name = chapterName(chapter).toLowerCase().replace("ruka", "Ruka");
  return name.charAt(0).toUpperCase() + name.slice(1);
};

function StoryCopy({ paragraphs, lead }: { paragraphs: readonly string[]; lead?: boolean }) {
  return (
    <div className="max-w-[66ch] space-y-5">
      {paragraphs.map((paragraph, index) => (
        <p key={paragraph} data-v3-reveal="" className={lead && index === 0 ? "v3-lead !text-v3-fg" : "leading-[1.7] text-v3-soft md:text-[1.0625rem]"}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}

function StoryImage({ image, size = "full", align = "left" }: { image: StoryImageType; size?: "full" | "medium"; align?: "left" | "right" }) {
  return <EditorialImage {...image} className={cn(size === "medium" && "max-w-md", align === "right" && "ml-auto")} imageClassName={imageClass(image)} />;
}

function StoryGallery({ images, layout }: { images: readonly StoryImageType[]; layout?: "balanced" | "portrait-document" }) {
  return (
    <div className={cn("grid gap-6 md:items-start", layout === "portrait-document" ? "md:grid-cols-[0.78fr_1.22fr]" : "md:grid-cols-2")}>
      {images.map((image, index) => (
        <EditorialImage key={image.src} {...image} index={index} imageClassName={imageClass(image)} />
      ))}
    </div>
  );
}

function StoryQuote({ text, context }: { text: string; context?: string }) {
  return (
    <AboutReveal>
      <blockquote className="rounded-v3-lg bg-v3-wash p-6 sm:p-10">
        <p className="max-w-[34ch] text-balance text-[1.375rem] font-medium leading-snug tracking-[-0.018em] text-v3-fg sm:max-w-[40ch] sm:text-[1.75rem]">“{text}”</p>
        {context && <footer className="v3-small mt-5 text-v3-soft">{context}</footer>}
      </blockquote>
    </AboutReveal>
  );
}

function StoryMetrics({ items }: { items: readonly StoryMetric[] }) {
  const single = items.length === 1;
  return (
    <dl className={cn("grid border-y border-v3-line-strong", !single && "sm:grid-cols-3")}>
      {items.map((metric, index) => (
        <div
          key={`${metric.value}-${metric.label}`}
          className={cn(
            "flex flex-col gap-3 py-6 sm:py-8",
            single && "sm:flex-row sm:items-baseline sm:gap-6",
            index > 0 && "border-t border-v3-line sm:border-l sm:border-t-0 sm:pl-6",
            !single && "sm:pr-6",
          )}
        >
          <dt className="v3-body order-2">{metric.label}</dt>
          <dd className="v3-figure order-1 whitespace-nowrap">{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function StoryArchive({ block }: { block: Extract<StoryBlock, { type: "archive" }> }) {
  return (
    <V3Card as="section" aria-label={block.title}>
      <AboutReveal className="grid justify-items-start gap-4">
        <V3Eyebrow label="ARCHIVO ETINER" className="!text-v3-accent" />
        <h4 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.022em] text-v3-fg sm:text-3xl">{block.title}</h4>
        <p className="v3-body">{block.intro}</p>
      </AboutReveal>

      <div className="mt-8 sm:mt-10">
        {block.items.map((item) => (
          <article key={item.image.src} className="grid gap-6 border-t border-v3-line py-8 last:pb-0 sm:py-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
            <AboutReveal>
              <p className="v3-micro text-v3-accent">{item.label}</p>
              <h5 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.014em] text-v3-fg">{item.title}</h5>
              <p className="v3-small mt-2 !leading-relaxed text-v3-soft">{item.description}</p>
            </AboutReveal>
            <EditorialImage {...item.image} presentation="document" index={1} imageClassName="h-auto object-contain" />
          </article>
        ))}
      </div>
    </V3Card>
  );
}

function StoryTimeline({ items }: { items: Extract<StoryBlock, { type: "timeline" }>["items"] }) {
  return (
    <ol className="relative grid gap-7 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-px before:bg-v3-line-strong">
      {items.map((item) => (
        <li key={item.date} data-v3-reveal="" className="relative grid gap-1 pl-8 sm:grid-cols-[8.5rem_1fr] sm:gap-6">
          <span className="absolute left-0 top-2 size-[11px] rounded-full border-2 border-v3-accent bg-v3-bg" aria-hidden="true" />
          <time className="text-sm font-semibold leading-7 text-v3-accent">{item.date}</time>
          <p className="max-w-[56ch] leading-7 text-v3-soft">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}

function StoryEvolution({ steps }: { steps: Extract<StoryBlock, { type: "evolution" }>["steps"] }) {
  return (
    <AboutReveal className="flex flex-col items-start gap-3 border-t border-v3-line pt-8 sm:flex-row sm:flex-wrap sm:items-center">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <Fragment key={step}>
            <V3Badge tone={last ? "info" : "neutral"} className="!min-h-10 !px-4 tracking-[0.06em]">
              {step}
            </V3Badge>
            {!last && (
              <span className="ml-4 text-v3-muted sm:ml-0" aria-hidden="true">
                <ArrowRight size={16} className="hidden sm:block" />
                <ArrowDown size={16} className="sm:hidden" />
              </span>
            )}
          </Fragment>
        );
      })}
    </AboutReveal>
  );
}

function StoryBlockRenderer({ block }: { block: StoryBlock }) {
  switch (block.type) {
    case "copy":
      return <StoryCopy paragraphs={block.paragraphs} lead={block.lead} />;
    case "image":
      return <StoryImage image={block.image} size={block.size} align={block.align} />;
    case "gallery":
      return <StoryGallery images={block.images} layout={block.layout} />;
    case "quote":
      return <StoryQuote text={block.text} context={block.context} />;
    case "metrics":
      return <StoryMetrics items={block.items} />;
    case "archive":
      return <StoryArchive block={block} />;
    case "timeline":
      return <StoryTimeline items={block.items} />;
    case "evolution":
      return <StoryEvolution steps={block.steps} />;
    default:
      return null;
  }
}

function StoryChapter({ chapter }: { chapter: StoryChapterType }) {
  return (
    <article
      id={chapter.id}
      data-story-chapter={chapter.number}
      className={cn(
        "py-14 first:pt-0 last:pb-0 lg:py-20",
        // The chapter where everything stops is told in a darker room.
        chapter.dark && "-mx-5 !max-w-none border-y border-v3-line-strong bg-v3-sunk px-5 md:-mx-8 md:px-8 lg:mx-0 lg:rounded-v3-lg lg:border lg:px-12 lg:py-16",
      )}
    >
      <AboutReveal className="grid justify-items-start gap-4">
        <V3Eyebrow index={chapter.number} label={chapterName(chapter)} />
        <h3 className="v3-h2">{chapter.title}</h3>
      </AboutReveal>
      <div className="mt-8 space-y-10 lg:mt-10 lg:space-y-14">
        {chapter.blocks.map((block, index) => (
          <StoryBlockRenderer key={`${chapter.id}-${block.type}-${index}`} block={block} />
        ))}
      </div>
    </article>
  );
}

export function AboutStory() {
  const [activeChapter, setActiveChapter] = useState("01");

  useEffect(() => {
    if (typeof window.IntersectionObserver !== "function") return;
    const chapters = Array.from(document.querySelectorAll<HTMLElement>("[data-story-chapter]"));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const chapter = visible?.target.getAttribute("data-story-chapter");
        if (chapter) setActiveChapter(chapter);
      },
      { rootMargin: "-25% 0px -55%", threshold: [0, 0.15, 0.35, 0.6] },
    );

    chapters.forEach((chapter) => observer.observe(chapter));
    return () => observer.disconnect();
  }, []);

  return (
    <CompanySection id="historia" headingId="story-heading" eyebrow="NUESTRA HISTORIA" title="Cuatro capítulos. La misma obsesión por entender el problema real.">
      <div className="grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16 xl:gap-24">
        <aside className="hidden lg:block" aria-label="Capítulos de la historia">
          <div className="sticky top-28">
            <div className="v3-micro mb-4 flex items-center justify-between text-v3-muted">
              <span>Capítulos</span>
              <span className="v3-num">{activeChapter} / 04</span>
            </div>
            <ol>
              {storyChapters.map((chapter) => (
                <li key={chapter.id}>
                  <a href={`#${chapter.id}`} aria-current={activeChapter === chapter.number ? "step" : undefined} className="v3-toc__link !grid grid-cols-[1.5rem_1fr] gap-2">
                    <span className="v3-num">{chapter.number}</span>
                    <span>{chapterLabel(chapter)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <div className="min-w-0">
          {storyChapters.map((chapter) => (
            <StoryChapter key={chapter.id} chapter={chapter} />
          ))}
        </div>
      </div>
    </CompanySection>
  );
}
