import { ArrowUpRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { SalesModuleScene } from "@/components/v3/platform/SalesModuleScene";
import { FinanceModuleScene } from "@/components/v3/platform/FinanceModuleScene";
import { BiModuleScene } from "@/components/v3/platform/BiModuleScene";
import { AssistantModuleScene } from "@/components/v3/platform/AssistantModuleScene";
import { InventoryModuleScene } from "@/components/v3/platform/InventoryModuleScene";
import { BillingModuleScene } from "@/components/v3/platform/BillingModuleScene";
import { type SceneProps } from "@/components/v3/platform/platformParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { V3Section } from "@/components/v3/ui/V3Section";
import { V3_DECORATIVE } from "@/components/v3/ui/V3Window";
import { useV3Tabs } from "@/components/v3/ui/v3Tabs";
import { V3_PLATFORM_MODULES, V3_PLATFORM_ORDER, buildV3PlatformScenes, v3Platform, type V3PlatformModule, type V3PlatformScenes } from "@/content/v3/platform";
import { trackV3 } from "@/utils/v3Onboarding";
import "@/styles/v3/platform.css";

const COUNT = V3_PLATFORM_ORDER.length;
const REDUCED = "(prefers-reduced-motion: reduce)";

const SCENES: Record<V3PlatformModule, (props: SceneProps) => JSX.Element> = {
  sales: SalesModuleScene,
  finance: FinanceModuleScene,
  bi: BiModuleScene,
  assistant: AssistantModuleScene,
  inventory: InventoryModuleScene,
  billing: BillingModuleScene,
};

/* ------------------------------------------------------------------ Section */

type PanelProps = { module: V3PlatformModule; active: boolean; data: V3PlatformScenes; panelProps: { id: string; "aria-labelledby": string } };

/**
 * One module, whole in the server HTML: name, H3, what it does, three facts, the honest limit and a link,
 * then its scene. On wide screens only the active one shows (`data-state` + CSS, never `hidden`); on phones
 * the five are stacked and open.
 */
function ModulePanel({ module, active, data, panelProps }: PanelProps) {
  const copy = V3_PLATFORM_MODULES[module];
  const Scene = SCENES[module];
  return (
    <div {...panelProps} role="tabpanel" data-state={active ? "active" : "inactive"} className={`v3-plat__panel v3-plat__panel--${module}`}>
      <p className="v3-plat__kicker">{copy.tab}</p>
      <h3 className="v3-plat__title">{copy.title}</h3>
      <p className="v3-plat__body">{copy.body}</p>
      <dl className="v3-plat__facts">
        {copy.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.text}</dd>
          </div>
        ))}
      </dl>
      {copy.note ? <p className="v3-plat__note">{copy.note}</p> : null}
      {copy.link ? (
        <p className="v3-plat__more">
          <Link to={copy.link.href} className="v3-link">
            {copy.link.label}
          </Link>
          <ArrowUpRight aria-hidden="true" />
        </p>
      ) : null}
      <div {...V3_DECORATIVE} data-nosnippet="" data-v3-plat-scene="" className="v3-plat__scene">
        <div className={`v3-plat-scene v3-plat-scene--${module}`}>
          <div className="v3-plat-scene__cam">
            <div className="v3-plat-scene__float">
              <Scene data={data} />
            </div>
          </div>
          <p className="v3-plat-scene__note">{v3Platform.example}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * «Plataforma»: what Ruka brings besides purchases. Wide screens: five tabs over one lit stage, the active
 * module's copy beside its scene. Phones: the five stacked, each with its scene. Tabs move only on click or keys.
 */
export function V3Platform() {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const { industry } = useV3Industry();
  const data = useMemo(() => buildV3PlatformScenes(industry), [industry]);

  const select = (index: number) => {
    if (index === active) return;
    setActive(index);
    trackV3("v3_module_select", { module: V3_PLATFORM_ORDER[index] });
  };
  const tabs = useV3Tabs({ count: COUNT, selected: active, onSelect: select });

  // Each scene enters the first time it is seen, and its idle float only runs while it is on screen.
  // Set from here (not rendered) so the server HTML and a visit without JS show every sheet in place.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window.IntersectionObserver !== "function" || typeof window.matchMedia !== "function") return;
    if (window.matchMedia(REDUCED).matches) return;
    const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-v3-plat-scene]"));
    scenes.forEach((scene) => scene.setAttribute("data-seen", "false"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const scene = entry.target as HTMLElement;
          scene.setAttribute("data-inview", String(entry.isIntersecting));
          if (entry.isIntersecting) scene.setAttribute("data-seen", "true");
        }
      },
      { threshold: 0.25 },
    );
    scenes.forEach((scene) => observer.observe(scene));
    return () => observer.disconnect();
  }, []);

  return (
    <V3Section id={v3Platform.id} title={v3Platform.title} lead={v3Platform.lead} contained={false} className="v3-plat">
      <div ref={rootRef} className="v3-plat__room">
        <div aria-hidden="true" className="v3-plat__light" />
        <div className="v3-container">
          <div data-v3-reveal="" style={{ "--v3-i": 2 } as CSSProperties} className="v3-plat__bar">
            <div {...tabs.listProps} aria-label={v3Platform.tablist} className="v3-plat__tabs">
              {V3_PLATFORM_ORDER.map((module, index) => {
                const { ref, ...tab } = tabs.getTabProps(index);
                return (
                  <button key={module} type="button" ref={ref} {...tab} className="v3-plat__tab">
                    {V3_PLATFORM_MODULES[module].tab}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="v3-plat__panels">
            {V3_PLATFORM_ORDER.map((module, index) => {
              const panel = tabs.getPanelProps(index);
              return <ModulePanel key={module} module={module} active={index === active} data={data} panelProps={{ id: panel.id, "aria-labelledby": panel["aria-labelledby"] }} />;
            })}
          </div>
        </div>
      </div>
    </V3Section>
  );
}
