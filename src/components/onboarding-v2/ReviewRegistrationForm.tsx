import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { OnboardingFrame } from "@/components/onboarding-v2/OnboardingFrame";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";

const defaultReviewData = {
  firstName: "Camila",
  lastName: "Operaciones",
  email: "demo@ruka.ai",
  nombreRestaurante: "Empresa Demo",
  ciudad: "Santiago",
  whatsapp: "",
};

export function ReviewRegistrationForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(defaultReviewData);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate("/onboarding-success?onboardingDebug=1", {
      state: {
        leadId: "debug-ux",
        restaurantName: formData.nombreRestaurante || "Empresa Demo",
        firstName: formData.firstName || "Camila",
        lastName: formData.lastName || "Operaciones",
        email: formData.email || "demo@ruka.ai",
        ciudad: formData.ciudad || "Santiago",
        whatsapp: formData.whatsapp,
      },
    });
  };

  const updateField = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  return (
    <OnboardingFrame isReview reviewDetail="Formulario seguro de prueba" centered>
      <V3PageHead
        className="!mb-0"
        eyebrow="Revisión del journey"
        title="Entra al onboarding sin crear un lead."
        lead="Puedes editar estos datos o avanzar con los valores de prueba. Estos datos no se guardan ni se envían."
        aside={
          <form onSubmit={handleSubmit} className="v3-card v3-card--panel">
            <h2 className="v3-h3">Datos de prueba</h2>
            <p className="mt-2 text-v3-soft">Todos los campos son opcionales en modo review.</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="v3-label">Nombre</span>
                <input name="firstName" value={formData.firstName} onChange={updateField} className="v3-input" />
              </label>
              <label className="block">
                <span className="v3-label">Apellido</span>
                <input name="lastName" value={formData.lastName} onChange={updateField} className="v3-input" />
              </label>
              <label className="block sm:col-span-2">
                <span className="v3-label">Email</span>
                <input name="email" type="email" value={formData.email} onChange={updateField} className="v3-input" />
              </label>
              <label className="block sm:col-span-2">
                <span className="v3-label">Empresa</span>
                <input name="nombreRestaurante" value={formData.nombreRestaurante} onChange={updateField} className="v3-input" />
              </label>
              <label className="block">
                <span className="v3-label">Ciudad</span>
                <input name="ciudad" value={formData.ciudad} onChange={updateField} className="v3-input" />
              </label>
              <label className="block">
                <span className="v3-label">WhatsApp opcional</span>
                <input name="whatsapp" value={formData.whatsapp} onChange={updateField} className="v3-input" />
              </label>
            </div>

            <button type="submit" className="v3-btn v3-btn--block mt-6">
              Abrir onboarding
              <ArrowRight className="v3-btn__icon" strokeWidth={2.25} aria-hidden="true" />
            </button>
          </form>
        }
      />
    </OnboardingFrame>
  );
}
