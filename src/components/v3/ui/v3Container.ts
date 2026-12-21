import { useEffect, useState, type RefObject } from "react";

/** `[maxWidth, className]`: the class applies while the element is at most that wide. List them narrowest first. */
export type V3WidthStep = readonly [maxWidth: number, className: string];

const hasContainerQueries = () => typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("container-type: inline-size");

/**
 * Windows adapt to their own width with container queries. Where the browser lacks them (Safari before 16) this
 * measures the element instead and returns the class that draws the same layout; everywhere else it returns ""
 * and does no work. Pass module-level constants so the effect runs once.
 */
export function useWidthFallback(ref: RefObject<HTMLElement>, steps: readonly V3WidthStep[], otherwise = ""): string {
  const [className, setClassName] = useState("");
  useEffect(() => {
    const node = ref.current;
    if (!node || hasContainerQueries() || typeof ResizeObserver !== "function") return;
    const measure = () => {
      const width = node.getBoundingClientRect().width;
      setClassName(steps.find(([max]) => width <= max)?.[1] ?? otherwise);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, steps, otherwise]);
  return className;
}
