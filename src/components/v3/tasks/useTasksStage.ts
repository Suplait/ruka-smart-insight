import { useCallback, useEffect, useRef, type RefObject } from "react";

/** Same condition as the pinned layout in tasks.css: the stage only pins (and scroll only drives it) here. */
const PINNED = "(min-width: 1024px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

type TasksStageOptions = {
  rootRef: RefObject<HTMLElement>;
  /** The tall track; its first child is the pinned stage. */
  trackRef: RefObject<HTMLElement>;
  count: number;
  /** Called when scrolling moves the stage to another task. */
  onStep: (index: number) => void;
};

/**
 * Drives the stage of the tasks section without taking the scroll away from the visitor:
 * the stage is `position: sticky` over a tall track and the task on screen is a function of how far that
 * track has travelled. Choosing a task (click or keys) moves the scroll to that task's stretch, so the
 * scroll stays the single source of truth. Also: scenes enter once when first seen, the idle motion pauses
 * out of view, and a fine pointer tilts the scene on a spring.
 * Without JS, matchMedia or motion, the section is the static first task and its tabs still work.
 */
export function useTasksStage({ rootRef, trackRef, count, onStep }: TasksStageOptions) {
  const step = useRef(0);
  const lock = useRef<{ target: number; until: number } | null>(null);
  const report = useRef(onStep);
  useEffect(() => {
    report.current = onStep;
  }, [onStep]);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const pin = track?.firstElementChild;
    if (!root || !track || !(pin instanceof HTMLElement) || typeof window.matchMedia !== "function") return;

    const pinned = window.matchMedia(PINNED);
    const reduced = window.matchMedia(REDUCED).matches;
    const hasObserver = typeof window.IntersectionObserver === "function";
    let frame = 0;
    let stickyTop = 0;
    let span = 0;

    const measure = () => {
      stickyTop = parseFloat(getComputedStyle(pin).top) || 0;
      span = track.offsetHeight - pin.offsetHeight;
    };

    const read = () => {
      frame = 0;
      if (!pinned.matches || span <= 0) return;
      const travelled = clamp((stickyTop - track.getBoundingClientRect().top) / span, 0, 1);
      const position = Math.min(count - 0.0001, travelled * count);
      const index = Math.floor(position);
      root.style.setProperty("--v3-tasks-p", (position - index).toFixed(3));
      const held = lock.current;
      if (held) {
        if (index !== held.target && performance.now() < held.until) return;
        lock.current = null;
      }
      if (index !== step.current) {
        step.current = index;
        report.current(index);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(read);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    // The scroll is only read while the section is near the screen.
    let listening = false;
    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) {
        measure();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        onScroll();
      } else {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
      }
    };

    // Pointer tilt: a spring towards the pointer, only where there is a real pointer and motion is welcome.
    const tilt = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let spring = 0;
    const swing = () => {
      tilt.vx = (tilt.vx + (tilt.tx - tilt.x) * 0.06) * 0.8;
      tilt.vy = (tilt.vy + (tilt.ty - tilt.y) * 0.06) * 0.8;
      tilt.x += tilt.vx;
      tilt.y += tilt.vy;
      root.style.setProperty("--v3-tasks-tilt-x", `${tilt.y.toFixed(3)}deg`);
      root.style.setProperty("--v3-tasks-tilt-y", `${tilt.x.toFixed(3)}deg`);
      const resting = Math.abs(tilt.tx - tilt.x) < 0.01 && Math.abs(tilt.ty - tilt.y) < 0.01 && Math.abs(tilt.vx) < 0.01 && Math.abs(tilt.vy) < 0.01;
      spring = resting ? 0 : window.requestAnimationFrame(swing);
    };
    const aim = (x: number, y: number) => {
      tilt.tx = x;
      tilt.ty = y;
      if (!spring) spring = window.requestAnimationFrame(swing);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      aim((event.clientX / window.innerWidth - 0.5) * 5, (0.5 - event.clientY / window.innerHeight) * 3.5);
    };
    const onPointerLeave = () => aim(0, 0);
    const tilts = !reduced && window.matchMedia(FINE_POINTER).matches;
    if (tilts) {
      root.addEventListener("pointermove", onPointerMove, { passive: true });
      root.addEventListener("pointerleave", onPointerLeave, { passive: true });
    }

    if (!hasObserver) {
      listen(true);
      return () => {
        listen(false);
        window.cancelAnimationFrame(frame);
        window.cancelAnimationFrame(spring);
        root.removeEventListener("pointermove", onPointerMove);
        root.removeEventListener("pointerleave", onPointerLeave);
      };
    }

    const near = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        root.setAttribute("data-inview", visible ? "true" : "false");
        listen(visible);
      },
      { rootMargin: "25% 0px 25% 0px" },
    );
    near.observe(root);

    // Each scene enters once, the first time it is really on screen. What is already visible never blinks.
    const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-v3-task-scene]"));
    const arrive = reduced
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              entry.target.setAttribute("data-seen", "true");
              arrive?.unobserve(entry.target);
            }
          },
          { threshold: 0.3 },
        );
    if (arrive) {
      const viewport = window.innerHeight;
      const tops = scenes.map((scene) => scene.getBoundingClientRect().top);
      scenes.forEach((scene, index) => {
        if (tops[index] < viewport * 0.8) return;
        scene.setAttribute("data-seen", "false");
        arrive.observe(scene);
      });
    }

    return () => {
      near.disconnect();
      arrive?.disconnect();
      listen(false);
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(spring);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeAttribute("data-inview");
      scenes.forEach((scene) => scene.removeAttribute("data-seen"));
    };
  }, [rootRef, trackRef, count]);

  /** Moves the scroll to the stretch of a task. Pinned, the jump is invisible: only the scene changes. */
  const goTo = useCallback(
    (index: number) => {
      step.current = index;
      const track = trackRef.current;
      const pin = track?.firstElementChild;
      if (!track || !(pin instanceof HTMLElement) || typeof window.matchMedia !== "function" || !window.matchMedia(PINNED).matches) return;
      const stickyTop = parseFloat(getComputedStyle(pin).top) || 0;
      const span = track.offsetHeight - pin.offsetHeight;
      if (span <= 0) return;
      const rect = track.getBoundingClientRect();
      const isPinned = rect.top <= stickyTop + 1 && rect.bottom >= stickyTop + pin.offsetHeight - 1;
      lock.current = { target: index, until: performance.now() + 1400 };
      window.scrollTo({ top: window.scrollY + rect.top - stickyTop + (span * (index + 0.5)) / count, behavior: isPinned ? "instant" : "smooth" });
    },
    [trackRef, count],
  );

  return { goTo };
}
