import { ArrowRight, LoaderCircle } from "lucide-react";
import { OnboardingFrame } from "@/components/onboarding-v2/OnboardingFrame";
import { VolumeSelector } from "@/components/onboarding-v2/VolumeSelector";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";

type VolumeStepViewProps = {
  selectedCount: number;
  onChange: (count: number) => void;
  onContinue: () => void;
  isLoading: boolean;
  isReview?: boolean;
};

export function VolumeStepView({ selectedCount, onChange, onContinue, isLoading, isReview = false }: VolumeStepViewProps) {
  return (
    <OnboardingFrame isReview={isReview} reviewDetail="Paso de volumen" centered>
      <V3PageHead
        className="!mb-10 lg:!mb-12"
        eyebrow="Antes de agendar"
        title="Cuéntanos tu volumen."
        lead="Una aproximación está bien. Elige el tramo que mejor representa tu operación antes de ver los horarios disponibles."
      />

      <VolumeSelector selectedCount={selectedCount} onChange={onChange} />

      <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
        <button type="button" onClick={onContinue} disabled={isLoading} className="v3-btn v3-btn--lg w-full sm:w-auto sm:min-w-44">
          {isLoading ? (
            <>
              <LoaderCircle className="h-[18px] w-[18px] animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Guardando...
            </>
          ) : (
            <>
              Continuar
              <ArrowRight className="v3-btn__icon" strokeWidth={2.25} aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-sm text-v3-soft">El siguiente paso es elegir una hora.</p>
      </div>
    </OnboardingFrame>
  );
}
