import { Info } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { billingStates } from "@/content/billingExperience";

export function BillingStatusGuide() {
  const [selected, setSelected] = useState("sent");
  return (
    <div className="v3-card v3-card--panel grid gap-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:!p-12">
      <div>
      <h3 className="v3-h3 lg:!text-[1.75rem]">
        El estado cambia lo que haces después.
      </h3>
      <p className="v3-body mt-4">
        Explora qué significa cada estado. Esta es una guía, no una consulta al
        SII.
      </p>
      </div>
      <Tabs value={selected} onValueChange={setSelected}>
        <TabsList
          aria-label="Estados de un documento"
          className="v3-seg h-auto !grid !w-full grid-cols-2 sm:grid-cols-4"
        >
          {billingStates.map((state) => (
            <TabsTrigger
              key={state.id}
              value={state.id}
              className="v3-seg__item !px-2 data-[state=active]:shadow-none"
            >
              {state.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {billingStates.map((state) => (
          <TabsContent
            key={state.id}
            value={state.id}
            forceMount
            hidden={selected !== state.id}
            className="mt-6 data-[state=inactive]:hidden"
          >
            <h4 className="v3-h3">{state.title}</h4>
            <p className="v3-body mt-3">{state.text}</p>
            <p className="mt-4 font-semibold text-v3-fg">
              Siguiente acción: {state.action.toLowerCase()}.
            </p>
            <p className="v3-callout mt-6 flex items-start gap-3">
              <Info size={17} className="mt-0.5 shrink-0 text-v3-accent" aria-hidden="true" />
              <span>{state.limit}</span>
            </p>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
