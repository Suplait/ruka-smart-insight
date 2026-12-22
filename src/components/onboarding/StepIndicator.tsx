
import React from 'react';

type StepProps = {
  currentStep: number;
  totalSteps: number;
};

const StepIndicator = ({
  currentStep,
  totalSteps
}: StepProps) => {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({
        length: totalSteps
      }).map((_, index) => (
        <div
          key={index}
          className={`h-2.5 rounded-full motion-safe:transition-all motion-safe:duration-300 ${
            index < currentStep
              ? "w-8 bg-v3-brand"
              : index === currentStep
                ? "w-8 bg-v3-brand"
                : "w-2.5 bg-v3-line-strong"
          }`}
        />
      ))}
    </div>
  );
};

export default StepIndicator;
