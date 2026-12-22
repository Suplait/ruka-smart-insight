import { ArrowRight, Check, MessageCircle, Shield, TrendingUp, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { CompanySection } from "@/components/company/CompanySection";
import ProductRegistrationForm from "@/components/product/ProductRegistrationForm";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Badge, V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { cn } from "@/lib/utils";

const scrollToForm = () => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("contact-form")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
};

function CheckList({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cn("grid gap-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 leading-relaxed text-v3-soft">
          <Check size={18} className="mt-1 shrink-0 text-v3-accent" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Actions({ className, solid = false }: { className?: string; solid?: boolean }) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <button type="button" className={cn("v3-btn", !solid && "v3-btn--ghost")} onClick={scrollToForm}>
        Comenzar Ahora <ArrowRight className="v3-btn__icon" aria-hidden="true" />
      </button>
      <button type="button" className="v3-btn v3-btn--ghost">
        <MessageCircle className="size-[18px]" aria-hidden="true" />
        Conversemos
      </button>
    </div>
  );
}

export default function ProductoEjemplo() {
  const [highlightForm] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");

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

  const features = [
    {
      icon: Zap,
      title: "Velocidad Excepcional",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt."
    },
    {
      icon: Shield,
      title: "Seguridad Garantizada",
      description: "Ut labore et dolore magna aliqua. Quis ipsum suspendisse ultrices gravida."
    },
    {
      icon: TrendingUp,
      title: "Resultados Comprobados",
      description: "Risus commodo viverra maecenas accumsan lacus vel facilisis volutpat est."
    }
  ];

  const benefits = [
    "Implementación en menos de 24 horas",
    "Ahorro de hasta 40% en costos operativos",
    "Integración con sistemas existentes",
    "Soporte 24/7 en español",
    "ROI positivo en el primer mes",
    "Actualizaciones automáticas incluidas"
  ];

  return (
    <V3PageShell
      stickyAction={false}
      seo={
        <Helmet>
          <title>Página de producto de ejemplo | Ruka.ai</title>
          <meta name="robots" content="noindex, nofollow, noarchive" />
          <link rel="canonical" href="https://www.ruka.ai/productos/ejemplo" />
        </Helmet>
      }
    >
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Producto de Ejemplo" />}
            title="Lorem Ipsum Dolor Sit Amet"
            lead="Consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris."
            actions={<Actions solid />}
            aside={
              <V3Card variant="panel" className="grid aspect-[4/3] place-content-center justify-items-center gap-4">
                <span className="grid size-16 place-items-center rounded-full bg-v3-wash">
                  <Zap size={28} className="text-v3-accent" aria-hidden="true" />
                </span>
                <p className="font-medium text-v3-soft">Demo o Video del Producto</p>
              </V3Card>
            }
          />
        </div>

        <CompanySection id="caracteristicas" headingId="caracteristicas-title" title="Características Principales" lead="Sed ut perspiciatis unde omnis iste natus error sit voluptatem">
          <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {features.map((feature) => (
              <V3Card key={feature.title}>
                <feature.icon size={24} className="text-v3-accent" aria-hidden="true" />
                <h3 className="v3-h3 mt-5">{feature.title}</h3>
                <p className="v3-body mt-3">{feature.description}</p>
              </V3Card>
            ))}
          </div>
        </CompanySection>

        <CompanySection
          id="beneficios"
          headingId="beneficios-title"
          title="Beneficios Comprobados"
          lead="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
        >
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <CheckList items={benefits} className="gap-4 md:text-lg" />
            <V3Card variant="sunk" className="grid aspect-[16/10] place-content-center justify-items-center gap-4">
              <TrendingUp size={56} strokeWidth={1.5} className="text-v3-accent" aria-hidden="true" />
              <p className="font-medium text-v3-soft">Gráfico o Imagen Demostrativa</p>
            </V3Card>
          </div>
        </CompanySection>

        <CompanySection id="precio" headingId="precio-title" title="Inversión Simple y Transparente" lead="Un solo plan, todo incluido">
          <V3Card variant="panel" className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:!p-12">
            <div>
              <h3 className="v3-h3">Plan Profesional</h3>
              <p className="v3-body mt-2">Todo lo que necesitas para transformar tu negocio</p>
              <p className="mt-8 flex flex-wrap items-end gap-x-3 gap-y-2">
                <span className="v3-figure">Desde $599</span>
                <span className="text-v3-soft">/mes</span>
              </p>
              <p className="v3-small mt-2 text-v3-muted">IVA incluido</p>
            </div>
            <div>
              <CheckList items={benefits} className="sm:grid-cols-2 sm:gap-x-8" />
              <Actions className="mt-8 border-t border-v3-line pt-8" />
            </div>
          </V3Card>
        </CompanySection>

        <section id="contact-form" className="v3-section !pb-0" aria-labelledby="contact-form-title">
          <div className="v3-container">
            <div className="grid items-start gap-10 border-t border-v3-line pt-6 lg:grid-cols-2 lg:gap-20 lg:pt-12">
              <div>
                <V3Badge>Respuesta en 24 horas</V3Badge>
                <h2 id="contact-form-title" className="v3-h2 mt-5">
                  Comienza Hoy Mismo
                </h2>
                <p className="v3-lead mt-4">Completa el formulario y nuestro equipo se pondrá en contacto contigo para comenzar tu transformación digital.</p>
                <CheckList items={["Setup inicial gratuito", "Onboarding personalizado", "Sin compromisos a largo plazo", "Soporte en español"]} className="mt-8" />
              </div>
              <ProductRegistrationForm highlightForm={highlightForm} timeLeft={timeLeft} pagePath="/productos/ejemplo" />
            </div>
          </div>
        </section>
      </div>
    </V3PageShell>
  );
}
