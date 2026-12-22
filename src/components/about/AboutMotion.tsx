import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const stagger = (index: number) => ({ "--v3-i": index }) as CSSProperties;

/** The entrance of the system (see useV3Reveal): nothing hides without JavaScript or with reduced motion. */
export function AboutReveal({ children, className, index = 0 }: { children: ReactNode; className?: string; index?: number }) {
  return (
    <div data-v3-reveal="" style={stagger(index)} className={className}>
      {children}
    </div>
  );
}

export function EditorialImage({
  src,
  alt,
  caption,
  presentation = "photo",
  className,
  imageClassName,
  index = 0,
  width,
  height,
  loading = "lazy",
}: {
  src: string;
  alt: string;
  caption: string;
  presentation?: "photo" | "document";
  className?: string;
  imageClassName?: string;
  index?: number;
  width: number;
  height: number;
  loading?: "eager" | "lazy";
}) {
  return (
    <figure data-v3-reveal="" style={stagger(index)} className={className}>
      <div className={presentation === "document" ? "v3-shot p-2 sm:p-4" : "overflow-hidden rounded-v3-lg border border-v3-line bg-v3-raise"}>
        <img src={src} alt={alt} width={width} height={height} loading={loading} decoding="async" className={cn("block w-full", imageClassName)} />
      </div>
      <figcaption className="v3-small mt-3 text-v3-muted">{caption}</figcaption>
    </figure>
  );
}
