import "@/styles/v3/tasks.css";
import "@/styles/v3/platform.css";
import { useEffect, useMemo, useRef } from "react";
import { BillingModuleScene } from "@/components/v3/platform/BillingModuleScene";
import { InventoryModuleScene } from "@/components/v3/platform/InventoryModuleScene";
import { TaskScene } from "@/components/v3/tasks/TaskScene";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { V3_DECORATIVE } from "@/components/v3/ui/V3Window";
import { buildV3PlatformScenes, v3Platform } from "@/content/v3/platform";
import type { V3Objective } from "@/utils/v3Onboarding";

/** The scene a page shows: one of the six tasks, or a module of the platform that has no task of its own. */
export type V3SceneKind = { task: V3Objective } | { module: "inventory" | "billing" };

const MODULES = { inventory: InventoryModuleScene, billing: BillingModuleScene } as const;
const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Sheets arrive the first time the scene is seen and the idle float runs only while it is on screen.
 * Set from here (never rendered) so the server HTML and a visit without JavaScript show every sheet in place.
 */
function useSceneEntrance() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = ref.current;
    if (!scene || typeof window.IntersectionObserver !== "function" || typeof window.matchMedia !== "function") return;
    if (window.matchMedia(REDUCED).matches) return;
    scene.setAttribute("data-seen", "false");
    const observer = new IntersectionObserver(
      ([entry]) => {
        scene.setAttribute("data-inview", String(entry.isIntersecting));
        if (entry.isIntersecting) scene.setAttribute("data-seen", "true");
      },
      { threshold: 0.2 },
    );
    observer.observe(scene);
    return () => {
      observer.disconnect();
      scene.removeAttribute("data-seen");
    };
  }, []);
  return ref;
}

/**
 * A scene of the landing (white sheets of the real product under one light) placed in any section. The replica
 * is decorative: the page tells the same thing in text, so assistive technology and snippets skip it.
 */
export function V3Scene({ scene, className }: { scene: V3SceneKind; className?: string }) {
  const ref = useSceneEntrance();
  const { industry } = useV3Industry();
  const platform = useMemo(() => buildV3PlatformScenes(industry), [industry]);

  if ("task" in scene) {
    // The task scenes are drawn for the stage of the tasks section: rebuild its frame, one task, always on stage.
    return (
      <div {...V3_DECORATIVE} data-nosnippet="" className={`v3-tasks v3-mkt-scene v3-mkt-scene--task ${className ?? ""}`} data-objective={scene.task}>
        <span aria-hidden="true" className="v3-mkt-scene__beam" />
        <div className="v3-tasks__list">
          <div className="v3-tasks__item" data-state="active">
            <div ref={ref} className="v3-tasks__scene">
              <TaskScene objective={scene.task} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const Module = MODULES[scene.module];
  return (
    <div {...V3_DECORATIVE} data-nosnippet="" className={`v3-mkt-scene v3-mkt-scene--module ${className ?? ""}`} data-module={scene.module}>
      <span aria-hidden="true" className="v3-mkt-scene__beam" />
      <div ref={ref} data-v3-plat-scene="" className="v3-plat__scene">
        <div className={`v3-plat-scene v3-plat-scene--${scene.module}`}>
          <div className="v3-plat-scene__cam">
            <div className="v3-plat-scene__float">
              <Module data={platform} />
            </div>
          </div>
          <p className="v3-plat-scene__note">{v3Platform.example}</p>
        </div>
      </div>
    </div>
  );
}
