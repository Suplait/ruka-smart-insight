import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { V3Objective } from "@/utils/v3Onboarding";

export type V3JourneyValue = {
  /** The task the visitor is looking at. Every CTA outside the hero intro carries it. */
  objective: V3Objective;
  /** Tasks whose example the visitor already operated. */
  tried: ReadonlySet<V3Objective>;
  /** The visitor generated the example roster in the hero. */
  heroGenerated: boolean;
  /** What the visitor answered on this page, if it asks something. Every CTA carries it to the portal. */
  term?: string;
  /** Where the actions of this page enter the portal: the example of the task (default) or straight to the account. */
  door?: "access";
  /** The campaign of this page, for the actions that do not name their own block. */
  campaign?: string;
  setObjective: (objective: V3Objective) => void;
  markTried: (objective: V3Objective) => void;
  setHeroGenerated: (generated: boolean) => void;
  setTerm: (term: string) => void;
};

export const V3_DEFAULT_OBJECTIVE: V3Objective = "payments";

const noop = () => {};

/** Outside a provider (isolated tests, stories) the journey is the default one and never changes. */
const fallback: V3JourneyValue = {
  objective: V3_DEFAULT_OBJECTIVE,
  tried: new Set<V3Objective>(),
  heroGenerated: false,
  setObjective: noop,
  markTried: noop,
  setHeroGenerated: noop,
  setTerm: noop,
};

const V3JourneyContext = createContext<V3JourneyValue>(fallback);

export function V3JourneyProvider({ children, initialObjective = V3_DEFAULT_OBJECTIVE, door, campaign }: { children: ReactNode; initialObjective?: V3Objective; door?: "access"; campaign?: string }) {
  const [objective, setObjective] = useState<V3Objective>(initialObjective);
  const [tried, setTried] = useState<ReadonlySet<V3Objective>>(() => new Set<V3Objective>());
  const [heroGenerated, setHeroGenerated] = useState(false);
  const [term, setTerm] = useState<string>();

  const markTried = useCallback((key: V3Objective) => {
    setTried((current) => (current.has(key) ? current : new Set(current).add(key)));
  }, []);

  const value = useMemo<V3JourneyValue>(
    () => ({ objective, tried, heroGenerated, term, door, campaign, setObjective, markTried, setHeroGenerated, setTerm }),
    [objective, tried, heroGenerated, term, door, campaign, markTried],
  );

  return <V3JourneyContext.Provider value={value}>{children}</V3JourneyContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useV3Journey(): V3JourneyValue {
  return useContext(V3JourneyContext);
}
