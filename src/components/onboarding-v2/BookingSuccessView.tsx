import { CalendarCheck2, Check, Clock3, Workflow } from "lucide-react";
import { OnboardingFrame } from "@/components/onboarding-v2/OnboardingFrame";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";
import { V3Badge, V3Card } from "@/components/v3/ds/V3Surface";

type BookingSuccessViewProps = {
  isReview?: boolean;
};

const successDetails = [
  { label: "30 minutos", icon: Clock3 },
  { label: "Revisamos tu proceso", icon: Workflow },
  { label: "Te ayudamos a definir cómo partir", icon: Check },
];

export function BookingSuccessView({ isReview = false }: BookingSuccessViewProps) {
  return (
    <OnboardingFrame isReview={isReview} reviewDetail="Post-agendamiento" centered>
      <V3PageHead
        className="!mb-0"
        trail={
          <div className="mb-5">
            <V3Badge tone="ok">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              Listo
            </V3Badge>
          </div>
        }
        title="Tu llamada quedó agendada."
        lead="En la reunión revisaremos tu proceso, los sistemas que usa tu equipo y cómo podría operarlo Ruka."
        actions={
          <>
            <V3ButtonLink to="/">Volver a Ruka</V3ButtonLink>
            {isReview ? (
              <V3TextLink to="/register?onboardingDebug=1" arrow={false}>
                Reiniciar review
              </V3TextLink>
            ) : null}
          </>
        }
        aside={
          <V3Card as="aside" variant="panel" className="lg:ml-auto lg:max-w-md">
            <CalendarCheck2 className="h-9 w-9 text-v3-ok" strokeWidth={1.6} aria-hidden="true" />
            <ul className="mt-6 divide-y divide-v3-line border-t border-v3-line">
              {successDetails.map(({ label, icon: Icon }) => (
                <li key={label} className="flex items-center gap-3.5 py-4 last:pb-0">
                  <Icon className="h-5 w-5 shrink-0 text-v3-accent" aria-hidden="true" />
                  <p className="font-semibold text-v3-fg">{label}</p>
                </li>
              ))}
            </ul>
          </V3Card>
        }
      />
    </OnboardingFrame>
  );
}
