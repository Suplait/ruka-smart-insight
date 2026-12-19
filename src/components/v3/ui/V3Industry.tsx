import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildV3Hero, type V3HeroData } from "@/content/v3/hero";
import { V3_DEFAULT_INDUSTRY, V3_INDUSTRIES, isV3Industry, type V3Industry, type V3IndustrySeed } from "@/content/v3/industries";
import { buildV3TaskScenes, type V3TaskScenesData } from "@/content/v3/tasks";
import { trackV3 } from "@/utils/v3Onboarding";

export type V3IndustryValue = {
  industry: V3Industry;
  seed: V3IndustrySeed;
  hero: V3HeroData;
  scenes: V3TaskScenesData;
  setIndustry: (industry: V3Industry) => void;
};

const build = (industry: V3Industry, setIndustry: (industry: V3Industry) => void): V3IndustryValue => ({
  industry,
  seed: V3_INDUSTRIES[industry],
  hero: buildV3Hero(industry),
  scenes: buildV3TaskScenes(industry),
  setIndustry,
});

const V3IndustryContext = createContext<V3IndustryValue>(build(V3_DEFAULT_INDUSTRY, () => {}));

/**
 * The example business of the whole page. The server renders the default industry; `?rubro=restaurantes`
 * (campaigns, the industry pages of the site) opens on another one once the browser is known.
 */
export function V3IndustryProvider({ children, industry: fixed }: { children: ReactNode; industry?: V3Industry }) {
  const [industry, setState] = useState<V3Industry>(fixed ?? V3_DEFAULT_INDUSTRY);

  // An industry page fixes its business on the server; elsewhere `?rubro=` can pick one once the browser is known.
  useEffect(() => {
    if (fixed) return;
    const requested = new URLSearchParams(window.location.search).get("rubro");
    if (isV3Industry(requested)) setState(requested);
  }, [fixed]);

  const value = useMemo(() => {
    const setIndustry = (next: V3Industry) => {
      setState(next);
      trackV3("v3_industry_select", { industry: next });
    };
    return build(industry, setIndustry);
  }, [industry]);

  return <V3IndustryContext.Provider value={value}>{children}</V3IndustryContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useV3Industry(): V3IndustryValue {
  return useContext(V3IndustryContext);
}
