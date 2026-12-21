import type { ReactNode } from "react";
import { Check, Clock3 } from "lucide-react";
import { OnboardingFrame } from "@/components/onboarding-v2/OnboardingFrame";

type CalendlyStageViewProps = {
  volumeLabel: string;
  children: ReactNode;
  isReview?: boolean;
  reviewDetail?: string;
};

const meetingTopics = [
  "Tu proceso",
  "Los sistemas que usa tu equipo",
  "Qué puede hacer Ruka",
  "Qué plan tiene sentido",
];

export function CalendlyStageView({ volumeLabel, children, isReview = false, reviewDetail }: CalendlyStageViewProps) {
  return (
    <OnboardingFrame isReview={isReview} reviewDetail={reviewDetail}>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-14">
        <aside className="lg:sticky lg:top-16">
          <p className="v3-page-head__eyebrow">Último paso</p>
          <h1 className="v3-h2">Elige una hora para revisar tu proceso.</h1>
          <p className="v3-body mt-4">
            Ya tenemos tu volumen. En 30 minutos revisamos qué trabajo manual quieres dejar de hacer, los sistemas que toca y qué plan tiene sentido para tu operación.
          </p>

          <div className="mt-7 border-y border-v3-line py-5">
            <p className="text-sm text-v3-muted">Tu volumen</p>
            <p className="v3-h3 mt-1">{volumeLabel}</p>
          </div>

          <section aria-labelledby="meeting-topics-title" className="mt-6">
            <h2 id="meeting-topics-title" className="flex items-center gap-2 font-semibold text-v3-fg">
              <Clock3 className="h-[18px] w-[18px] text-v3-accent" aria-hidden="true" />
              Qué revisamos
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {meetingTopics.map((topic) => (
                <li key={topic} className="flex items-start gap-3 text-[15px] leading-6 text-v3-soft">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-v3-accent" strokeWidth={2.5} aria-hidden="true" />
                  {topic}
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <section aria-label="Calendario para agendar" className="min-w-0">
          {children}
        </section>
      </div>
    </OnboardingFrame>
  );
}
