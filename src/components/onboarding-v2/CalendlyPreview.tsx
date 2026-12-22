import { CalendarDays } from "lucide-react";

type CalendlyPreviewProps = {
  onSimulateBooking: () => void;
  onBack: () => void;
};

export function CalendlyPreview({ onSimulateBooking, onBack }: CalendlyPreviewProps) {
  return (
    <div className="v3-card v3-card--dashed grid min-h-[480px] place-items-center text-center lg:min-h-[700px]">
      <div className="max-w-sm">
        <CalendarDays className="mx-auto h-9 w-9 text-v3-accent" strokeWidth={1.6} aria-hidden="true" />
        <p className="mt-5 text-sm font-semibold text-v3-accent">Calendly preview</p>
        <h2 className="v3-h3 mt-2">El calendario real aparecerá aquí.</h2>
        <p className="mt-3 text-v3-soft">Este modo no carga Calendly ni registra una conversión.</p>
        <div className="mt-7 flex flex-col items-center gap-2">
          <button type="button" onClick={onSimulateBooking} className="v3-btn">
            Simular agendamiento
          </button>
          <button type="button" onClick={onBack} className="v3-text-link px-3">
            Cambiar volumen
          </button>
        </div>
      </div>
    </div>
  );
}
