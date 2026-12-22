import { ArrowDown, ArrowUpRight, Building2, MapPin } from "lucide-react";
import { AboutFounders } from "@/components/about/AboutFounders";
import { AboutReveal, EditorialImage } from "@/components/about/AboutMotion";
import { AboutStory } from "@/components/about/AboutStory";
import { CompanySection } from "@/components/company/CompanySection";
import { AboutSeo } from "@/components/seo/AboutSeo";
import { V3ButtonLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import organization from "@/content/organization.json";

const principles = [
  {
    number: "01",
    title: "Ir al problema",
    copy: "Nuestras mejores decisiones aparecieron hablando con usuarios o metiéndonos directamente donde ocurría el problema.",
  },
  {
    number: "02",
    title: "No enamorarnos de la solución",
    copy: "PortSalud murió. Etiner tuvo que detenerse. Suplait no estaba creciendo. Aprendimos que cambiar de dirección a tiempo también es parte del trabajo.",
  },
  {
    number: "03",
    title: "La tecnología tiene que hacer trabajo",
    copy: "No queremos agregar otra herramienta a los sistemas de una empresa. Queremos reducir el trabajo manual del equipo.",
  },
] as const;

const supportOrganizations = [
  { name: "Microsoft", image: "/microsoft-560.webp", width: 560, height: 120, className: "max-h-8" },
  { name: "500 Global", image: "/500logo.png", width: 350, height: 351, className: "max-h-14" },
  { name: "Start-Up Chile", image: "/supporters/startup-chile.svg", width: 254, height: 23, className: "max-h-10" },
  { name: "CORFO", image: "/logocorfo.png", width: 500, height: 146, className: "max-h-10" },
] as const;

const operatingWords = ["REGISTRAR", "CRUZAR", "CONCILIAR", "ACTUALIZAR", "CALCULAR"] as const;

const ANCHORS = [
  { id: "historia", label: "Nuestra historia" },
  { id: "founders", label: "Fundadores" },
  { id: "hoy", label: "Hoy" },
] as const;

function HeroCollage() {
  return (
    <div className="grid grid-cols-12 items-start">
      <EditorialImage
        src="/about/story/founders-ruka.webp"
        alt="Camilo, Enzo, Lorenzo y Benjamín, los cuatro fundadores de Ruka"
        caption="Ruka · hoy"
        width={1000}
        height={1000}
        loading="eager"
        className="col-span-10 col-start-3 row-start-1 [&>figcaption]:text-right"
        imageClassName="aspect-square object-cover"
      />
      <EditorialImage
        src="/about/story/etiner-founders.webp"
        alt="Los cuatro fundadores de Ruka presentando Etiner"
        caption="Etiner · ahí ya estábamos los cuatro"
        width={1024}
        height={632}
        loading="eager"
        index={2}
        className="relative z-10 col-span-7 row-start-2 -mt-20 sm:-mt-28"
        imageClassName="aspect-[16/10] object-cover"
      />
    </div>
  );
}

function EditorialIntro() {
  return (
    <CompanySection
      id="equipo"
      headingId="intro-heading"
      title={
        <>
          Los productos cambiaron. <em className="v3-accent block">Nosotros seguimos juntos.</em>
        </>
      }
      aside={
        <p className="v3-lead">
          Nuestra historia como equipo empezó antes de que existiera Ruka. Cambiamos de industria, producto, modelo de negocio y país más de una vez. Los cuatro seguimos acá.
        </p>
      }
    >
      <AboutReveal className="grid divide-y divide-v3-line rounded-v3-lg border border-v3-line font-semibold leading-snug text-v3-fg md:grid-cols-[1.2fr_0.7fr_1.6fr] md:divide-x md:divide-y-0 [&>span]:px-6 [&>span]:py-5">
        <span>Casi una década construyendo juntos</span>
        <span>4 fundadores</span>
        <span>Producto · Tecnología · Growth · Operaciones · Finanzas</span>
      </AboutReveal>
    </CompanySection>
  );
}

function Principles() {
  return (
    <CompanySection id="aprendizajes" headingId="principles-heading" eyebrow="LO QUE NOS QUEDÓ DE TODO ESO" title="Hay cosas que aprendimos más de una vez.">
      <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
        {principles.map((principle, index) => (
          <AboutReveal key={principle.number} index={index}>
            <V3Card as="article" className="h-full">
              <span className="v3-num text-sm font-semibold text-v3-accent">{principle.number}</span>
              <h3 className="v3-h3 mt-6 text-balance">{principle.title}</h3>
              <p className="v3-body mt-3">{principle.copy}</p>
            </V3Card>
          </AboutReveal>
        ))}
      </div>
    </CompanySection>
  );
}

function OrganizationSection() {
  return (
    <CompanySection
      id="organizacion"
      headingId="organization-heading"
      eyebrow="RUKA.AI"
      title="Desde Santiago estamos construyendo Ruka para automatizar trabajo operativo real."
      aside={
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <MapPin size={20} className="text-v3-accent" aria-hidden="true" />
            <p className="mt-3 font-semibold text-v3-fg">Santiago, Chile</p>
            <p className="v3-small mt-1 text-v3-soft">
              {organization.addresses[0].streetAddress}, {organization.addresses[0].addressLocality}
            </p>
          </div>
          <div>
            <Building2 size={20} className="text-v3-accent" aria-hidden="true" />
            <p className="mt-3 font-semibold text-v3-fg">Identidad pública</p>
            <div className="flex flex-col items-start text-sm">
              <a className="v3-text-link" href="https://www.ruka.ai/">
                ruka.ai
              </a>
              <a className="v3-text-link" href="https://www.linkedin.com/company/rukaai/" target="_blank" rel="noopener noreferrer">
                LinkedIn oficial <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      }
    >
      <p className="v3-small text-v3-muted">Organizaciones que han sido parte del camino</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {supportOrganizations.map((item) => (
          <div key={item.name} className="v3-tile min-h-24 !rounded-v3-md !p-4">
            <img
              src={item.image}
              alt={item.name}
              width={item.width}
              height={item.height}
              loading="lazy"
              decoding="async"
              className={`w-auto max-w-[min(100%,9.5rem)] object-contain grayscale ${item.className}`}
            />
          </div>
        ))}
      </div>
    </CompanySection>
  );
}

function ClosingSection() {
  return (
    <CompanySection
      id="hoy"
      headingId="closing-heading"
      eyebrow="HOY"
      title="La historia cambió varias veces. El problema se volvió cada vez más claro."
      className="!pb-0"
    >
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
        <AboutReveal className="space-y-4">
          <p className="v3-lead">Las empresas ya tienen software, datos y sistemas.</p>
          <p className="v3-lead">Aun así, una enorme cantidad de trabajo sigue ocurriendo manualmente entre ellos.</p>
          <p className="v3-lead !text-v3-fg">Para eso estamos construyendo Ruka.</p>
        </AboutReveal>
        <div className="border-t border-v3-line">
          {operatingWords.map((word, index) => (
            <AboutReveal key={word} index={index} className="border-b border-v3-line py-3.5 text-xl font-semibold tracking-[-0.01em] text-v3-soft sm:text-2xl">
              {word}
            </AboutReveal>
          ))}
        </div>
      </div>

      <AboutReveal className="py-16 lg:py-28">
        <p className="v3-display max-w-[18ch]">
          Tu empresa ya tiene los sistemas. <span className="v3-accent block">Ruka hace el trabajo que queda entre medio.</span>
        </p>
      </AboutReveal>

      <div className="v3-next !mt-0 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="v3-small font-semibold text-v3-accent">ESTA ES LA HISTORIA QUE NOS TRAJO HASTA ACÁ</p>
          <h2 className="v3-h2 mt-3">Esto es lo que estamos construyendo ahora.</h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <V3ButtonLink to="/#tareas">Ver Ruka en acción</V3ButtonLink>
          <V3ButtonLink to="/register" variant="ghost" arrow={false}>
            Agendar 30 min
          </V3ButtonLink>
        </div>
      </div>
    </CompanySection>
  );
}

export default function AboutUs() {
  return (
    <V3PageShell seo={<AboutSeo />} stickyAction={false} pageLinks={ANCHORS}>
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Quiénes somos" />}
            title="No empezamos con Ruka."
            lead="Llegamos hasta acá después de casi una década construyendo, equivocándonos y volviendo a empezar."
            aside={<HeroCollage />}
          >
            <p className="v3-body mt-5">
              Somos los cuatro fundadores detrás de Ruka. Antes hubo turismo, una pandemia, una agencia, Suplait y más de una vez en que tuvimos que cambiar de dirección. Cada etapa dejó algo dentro de lo que construimos hoy.
            </p>
            <a href="#historia" className="v3-text-link mt-6">
              Leer la historia <ArrowDown size={16} className="shrink-0" aria-hidden="true" />
            </a>
          </V3PageHead>
        </div>
        <EditorialIntro />
        <AboutStory />
        <Principles />
        <AboutFounders />
        <OrganizationSection />
        <ClosingSection />
      </div>
    </V3PageShell>
  );
}
