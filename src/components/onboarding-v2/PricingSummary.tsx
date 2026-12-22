import { PRICING_PLANS } from "@/components/onboarding-v2/onboardingV2Data";

type PricingSummaryProps = {
  compact?: boolean;
};

export function PricingSummary({ compact = false }: PricingSummaryProps) {
  if (compact) {
    return (
      <section aria-labelledby="compact-pricing-title" className="border-t border-v3-line pt-5">
        <h2 id="compact-pricing-title" className="font-semibold text-v3-fg">
          Precios
        </h2>
        <dl className="mt-3 divide-y divide-v3-line">
          {PRICING_PLANS.map((plan) => (
            <div key={plan.name} className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-sm text-v3-soft">{plan.name}</dt>
              <dd className="v3-num font-semibold text-v3-fg">{plan.price}</dd>
            </div>
          ))}
        </dl>
      </section>
    );
  }

  return (
    <section aria-labelledby="pricing-title" className="v3-card v3-card--panel">
      <h2 id="pricing-title" className="v3-h3">
        Precios claros antes de hablar
      </h2>

      <div className="mt-5 divide-y divide-v3-line border-y border-v3-line">
        {PRICING_PLANS.map((plan) => (
          <div key={plan.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
            <div className="min-w-0">
              <p className="font-semibold text-v3-fg">{plan.name}</p>
              <p className="mt-0.5 text-sm text-v3-soft">{plan.capacity}</p>
            </div>
            <div className="text-right">
              <p className="v3-num text-lg font-semibold text-v3-fg">{plan.price}</p>
              <p className="text-[13px] text-v3-muted">/ mes</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-5 font-semibold text-v3-fg">¿Más volumen o un proceso distinto?</p>
      <p className="mt-1 text-v3-soft">Lo vemos contigo.</p>

      <p className="mt-5 text-[13px] leading-5 text-v3-muted">
        El plan depende del volumen total que procesa Ruka. Si estás cerca de un límite, usa un aproximado y lo confirmamos contigo.
      </p>
    </section>
  );
}
