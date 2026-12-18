import { V3_EXAMPLE_LABELS } from "@/content/v3/portal";
import { PurchasesScene } from "@/components/v3/tasks/PurchasesScene";
import { PricesScene } from "@/components/v3/tasks/PricesScene";
import { ReceptionScene } from "@/components/v3/tasks/ReceptionScene";
import { RecipesScene } from "@/components/v3/tasks/RecipesScene";
import { PaymentsScene } from "@/components/v3/tasks/PaymentsScene";
import { SuppliesScene } from "@/components/v3/tasks/SuppliesScene";


import type { V3Objective } from "@/utils/v3Onboarding";

const SCENES: Record<V3Objective, () => JSX.Element> = {
  purchases: PurchasesScene,
  supplies: SuppliesScene,
  prices: PricesScene,
  reception: ReceptionScene,
  recipes: RecipesScene,
  payments: PaymentsScene,
};

/**
 * The scene of a task: the real fragment of Ruka that the task produces, as sheets of paper under the light.
 * Decorative replica (the task is told by its panel): the caller hides it from assistive technology and snippets.
 */
export function TaskScene({ objective }: { objective: V3Objective }) {
  const Scene = SCENES[objective];
  return (
    <div className={`v3-tasks-scene v3-tasks-scene--${objective}`}>
      <div className="v3-tasks-scene__cam">
        <div className="v3-tasks-scene__float">
          <Scene />
        </div>
      </div>
      <p className="v3-tasks-scene__note">{V3_EXAMPLE_LABELS.business}</p>
    </div>
  );
}
