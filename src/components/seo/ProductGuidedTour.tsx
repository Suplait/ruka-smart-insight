import { useId, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, type LucideIcon } from "lucide-react";

export type ProductGuidedTourStep = {
  label: string;
  title: string;
  description: string;
  outcome: string;
  focus: { label: string; copy: string };
  Icon: LucideIcon;
  visual: ReactNode;
  aspect?: "standard" | "wide" | "cinema";
};

type ProductGuidedTourProps = {
  heading: string;
  intro: string;
  steps: readonly ProductGuidedTourStep[];
};

const aspectClasses = {
  standard: "aspect-[4/3]",
  wide: "aspect-[16/10]",
  cinema: "aspect-[4/3] sm:aspect-video",
};

export function ProductGuidedTour({ heading, intro, steps }: ProductGuidedTourProps) {
  const [activeStep, setActiveStep] = useState(0);
  const active = steps[activeStep];
  const tabsId = useId();

  const tabsRef = useRef<HTMLDivElement>(null);

  const selectStep = (index: number) => {
    const next = (index + steps.length) % steps.length;
    setActiveStep(next);
    // On phones the row scrolls: keep the current step in it without moving the page.
    const row = tabsRef.current;
    const tab = row?.children[next];
    if (row && tab instanceof HTMLElement) row.scrollLeft = tab.offsetLeft - row.offsetLeft;
  };

  return (
    <section className="v3-section" aria-labelledby="product-tour-title">
      <div className="v3-container">
        <header className="v3-section__head">
          <p className="v3-page-head__eyebrow">Producto en acción</p>
          <h2 id="product-tour-title" className="v3-h2">{heading}</h2>
          <p className="v3-lead v3-section__lead">{intro}</p>
        </header>

        <div className="v3-card v3-card--panel v3-card--flush">
          <div className="flex min-h-14 items-center justify-between border-b border-v3-line px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-v3-ok" aria-hidden="true" />
              <span className="text-sm font-semibold text-v3-soft">Recorrido de producto</span>
            </div>
            <span className="text-sm font-semibold tabular-nums text-v3-muted">{String(activeStep + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</span>
          </div>

          <div ref={tabsRef} className="v3-mkt-tour__tabs" role="tablist" aria-label="Pasos del recorrido">
            {steps.map((step, index) => {
              const Icon = step.Icon;
              const isActive = index === activeStep;
              return (
                <button
                  key={step.label}
                  id={`${tabsId}-tab-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`${tabsId}-panel-${index}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectStep(index)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowRight") selectStep(activeStep + 1);
                    if (event.key === "ArrowLeft") selectStep(activeStep - 1);
                  }}
                  className="v3-mkt-tour__tab"
                >
                  <Icon strokeWidth={1.75} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-[0.8125rem] font-medium tabular-nums text-v3-muted">0{index + 1}</span>
                    <span className="mt-0.5 block">{step.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div key={activeStep} id={`${tabsId}-panel-${activeStep}`} role="tabpanel" aria-labelledby={`${tabsId}-tab-${activeStep}`} className="grid duration-300 motion-safe:animate-in motion-safe:fade-in-0 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 p-3 sm:p-6 lg:p-8">
              <div className="v3-shot !rounded-v3-md">
                <div className={`relative overflow-hidden ${aspectClasses[active.aspect ?? "standard"]}`}>{active.visual}</div>
              </div>
            </div>

            <aside className="flex flex-col border-t border-v3-line p-5 sm:p-8 lg:border-l lg:border-t-0" aria-live="polite">
              <p className="text-sm font-semibold tabular-nums text-v3-accent">Paso {String(activeStep + 1).padStart(2, "0")}</p>
              <h3 className="v3-h3 mt-3">{active.title}</h3>
              <p className="v3-body mt-4">{active.description}</p>

              <div className="v3-callout mt-6 !px-4">
                <p className="flex items-center gap-2 font-semibold text-v3-accent">
                  <Eye className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  {active.focus.label}
                </p>
                <p className="mt-1">{active.focus.copy}</p>
              </div>

              <div className="mt-6 flex items-start gap-3 border-t border-v3-line pt-6">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-v3-ok-wash text-v3-ok"><Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /></span>
                <p className="text-sm leading-6 text-v3-soft"><span className="font-semibold text-v3-fg">Resultado. </span>{active.outcome}</p>
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 pt-8">
                <button type="button" onClick={() => selectStep(activeStep - 1)} className="v3-btn v3-btn--ghost w-12 !px-0" aria-label="Paso anterior"><ArrowLeft className="h-4 w-4" aria-hidden="true" /></button>
                <button type="button" onClick={() => selectStep(activeStep + 1)} className="v3-btn v3-btn--ghost">Siguiente <ArrowRight className="v3-btn__icon" aria-hidden="true" /></button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
