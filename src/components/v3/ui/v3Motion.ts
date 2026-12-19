import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const hasObserver = () => typeof window !== "undefined" && typeof window.IntersectionObserver === "function";
const prefersReduced = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(REDUCED).matches;

function subscribeReduced(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(REDUCED);
  query.addEventListener?.("change", onChange);
  return () => query.removeEventListener?.("change", onChange);
}

/**
 * True when the visitor asked for less motion, from the very first client render: a state seeded with it
 * (`useState(reduced ? "done" : "falling")`) never starts an animation by mistake.
 * False in the prerender and where matchMedia is missing.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduced, prefersReduced, () => false);
}

type InViewOptions = {
  /** Portion of the element that must be visible. Default 0.2. */
  threshold?: number;
  /** IntersectionObserver rootMargin. Default "0px". */
  rootMargin?: string;
};

/**
 * Turns true the first time the element enters the viewport and stays true.
 * Where IntersectionObserver is missing (old browsers, jsdom) it is true right away.
 */
export function useInViewOnce<T extends Element>(ref: RefObject<T>, { threshold = 0.2, rootMargin = "0px" }: InViewOptions = {}): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;
    if (!hasObserver()) {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, seen, threshold, rootMargin]);
  return seen;
}

/** `data-v3-in=""` while the entrance runs (the only moment the element carries a transition), "done" after it. */
const ENTERING = "";
const ENTERED = "done";

/**
 * Scroll reveal for the whole page: one IntersectionObserver on the root, each element once.
 * Mark an element with `data-v3-reveal` (optionally "window" or "fade") and, for a stagger, set `--v3-i`.
 * The root is armed (`data-v3-motion="on"`) only when motion is welcome and observable; otherwise nothing hides.
 * Elements already on screen when the page mounts are shown without animation, and nodes added later are picked up.
 */
export function useV3Reveal(rootRef: RefObject<HTMLElement>): void {
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !hasObserver() || prefersReduced()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-v3-in", ENTERING);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );

    // Read every position first, then write: one layout pass for the whole page instead of one per element.
    const viewport = window.innerHeight;
    const nodes = Array.from(root.querySelectorAll("[data-v3-reveal]")).filter((node) => !node.hasAttribute("data-v3-in"));
    const tops = nodes.map((node) => node.getBoundingClientRect().top);
    nodes.forEach((node, index) => {
      // What the visitor is already looking at never blinks out to animate back in.
      if (tops[index] < viewport) node.setAttribute("data-v3-in", ENTERED);
      else observer.observe(node);
    });
    root.setAttribute("data-v3-motion", "on");

    // Once an element has arrived it drops the entrance transition, so its own later state changes are not slowed.
    const settle = (event: TransitionEvent) => {
      const node = event.target;
      if (event.propertyName === "opacity" && node instanceof Element && node.getAttribute("data-v3-in") === ENTERING) node.setAttribute("data-v3-in", ENTERED);
    };
    root.addEventListener("transitionend", settle);

    const watch = (node: Element) => {
      if (!node.hasAttribute("data-v3-in")) observer.observe(node);
    };
    const mutations =
      typeof MutationObserver === "function"
        ? new MutationObserver((records) => {
            for (const record of records) {
              record.addedNodes.forEach((added) => {
                if (!(added instanceof Element)) return;
                if (added.matches("[data-v3-reveal]")) watch(added);
                added.querySelectorAll("[data-v3-reveal]").forEach(watch);
              });
            }
          })
        : null;
    mutations?.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations?.disconnect();
      root.removeEventListener("transitionend", settle);
      root.removeAttribute("data-v3-motion");
    };
  }, [rootRef]);
}
