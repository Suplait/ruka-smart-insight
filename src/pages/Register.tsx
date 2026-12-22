import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { useLocation } from "react-router-dom";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { V3Trail } from "@/components/v3/ds/V3PageHead";
import { cn } from "@/lib/utils";
import RegistrationForm from "@/components/restaurant/RegistrationForm";
import { AcquisitionFAQ } from "@/components/acquisition/AcquisitionFAQ";
import { AcquisitionSeo } from "@/components/acquisition/AcquisitionSeo";
import { AcquisitionSocialProof } from "@/components/acquisition/AcquisitionSocialProof";
import acquisitionSeo from "@/content/acquisitionSeo.json";
import { ReviewRegistrationForm } from "@/components/onboarding-v2/ReviewRegistrationForm";
import { isOnboardingDebugEnabledFromSearch } from "@/utils/onboardingDebug";
import {
  AcquisitionHero,
  AcquisitionProcessSection,
  AcquisitionSystemNote,
} from "@/components/acquisition/AcquisitionSections";

function RegisterProduction() {
  const [highlightForm, setHighlightForm] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");
  const [showScrollToForm, setShowScrollToForm] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const formSection = document.getElementById('mobile-form-section');
      if (formSection) {
        const rect = formSection.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        // Past the head, whose own action is the same one.
        setShowScrollToForm(!isVisible && window.scrollY > 480);
      } else {
        setShowScrollToForm(window.scrollY > 300);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const target = new Date();
      target.setHours(12, 0, 0, 0);
      if (now.getHours() >= 12) {
        target.setDate(target.getDate() + 1);
      }
      const diff = target.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor(diff % (1000 * 60 * 60) / (1000 * 60));
      setTimeLeft(`${hours}h ${minutes}m`);
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000);
    return () => clearInterval(timer);
  }, []);

  const scrollToForm = () => {
    const form = document.getElementById('mobile-form-section');
    if (form) {
      form.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
      setHighlightForm(true);
      setTimeout(() => setHighlightForm(false), 2000);
    }
  };

  return (
    <V3PageShell seo={<AcquisitionSeo {...acquisitionSeo.register} />} stickyAction={false} action={{ label: "Agendar 30 min", to: "/register", onClick: scrollToForm }}>
      <div className="v3-page">
        <div className="v3-container">
          {/* One form: after the pitch on phones, fixed beside it from 1024px. */}
          <div className="grid gap-y-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-x-14 lg:gap-y-24 xl:gap-x-20">
            <div className="grid min-w-0 content-start gap-16 lg:col-start-1 lg:row-start-1 lg:gap-24">
              <AcquisitionHero
                trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current={acquisitionSeo.register.pageName} />}
                eyebrow="Agentes IA para trabajo operativo"
                title={
                  <>
                    Cuéntanos qué trabajo manual <em className="v3-accent">quieres dejar de hacer.</em>
                  </>
                }
                description="Revisamos el proceso, los sistemas que toca y dónde Ruka puede hacerse cargo del trabajo manual."
                outcomes={[
                  { label: "Compras registradas" },
                  { label: "Conciliaciones ejecutadas" },
                  { label: "Sistemas actualizados" },
                ]}
                onCtaClick={scrollToForm}
              />

              <AcquisitionSocialProof />

              <AcquisitionProcessSection
                title="Qué revisamos contigo"
                steps={[
                  { title: "El proceso", description: "Qué hace hoy tu equipo manualmente." },
                  { title: "Los sistemas", description: "Dónde vive la información y dónde tiene que quedar." },
                  {
                    title: "Qué puede hacer Ruka",
                    description: "Qué parte del flujo podemos ejecutar y cómo partir.",
                  },
                ]}
              />

              <AcquisitionSystemNote
                title="Tus sistemas siguen siendo los mismos."
                description="Ruka se ocupa del trabajo repetitivo entre ellos, con las reglas que usa tu operación."
              />
            </div>

            <div id="mobile-form-section" className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              {/* It only sticks where the whole form fits: never a scroll inside the scroll. */}
              <div className="lg:[@media(min-height:840px)]:sticky lg:[@media(min-height:840px)]:top-[88px]">
                <RegistrationForm highlightForm={highlightForm} timeLeft={timeLeft} pagePath="/register" />
              </div>
            </div>

            <div className="min-w-0 lg:col-start-1 lg:row-start-2">
              <AcquisitionFAQ />
            </div>
          </div>
        </div>
      </div>

      <div className={cn("v3-sticky", showScrollToForm && "is-visible")}>
        <button type="button" onClick={scrollToForm} className="v3-btn v3-btn--sm v3-btn--touch v3-btn--block">
          Hablar con Ruka
          <ArrowRight aria-hidden="true" className="v3-btn__icon" strokeWidth={2.25} />
        </button>
      </div>
    </V3PageShell>
  );
}

export default function Register() {
  const location = useLocation();

  if (isOnboardingDebugEnabledFromSearch(location.search)) {
    return <ReviewRegistrationForm />;
  }

  return <RegisterProduction />;
}
