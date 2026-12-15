import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, LazyMotion, m as motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Database,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Braces,
  Layers3,
  Landmark,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Play,
  ReceiptText,
  Sparkles,
  Store,
  UsersRound,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import OperationalGapSection from "@/components/landing-v2/OperationalGapSection";
import { WorkSection } from "@/components/landing-v2/WorkSection";
import { LandingV2Seo } from "@/components/seo/LandingV2Seo";
import { customerLogos } from "@/content/customerLogos";
import landingV2Seo from "@/content/landingV2Seo.json";
import { pricingPlans } from "@/content/pricing";

const loadLandingMotion = () => import("@/components/landing-v2/motionFeatures").then((module) => module.default);

const CTA_LABEL = "Agendar 30 min";
const easeOut: [number, number, number, number] = [0.16, 1, 0.3, 1];

function ScrollProgress() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.22 });

  if (reduceMotion) return null;

  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-primary"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
}

function Reveal({
  children,
  className,
  delay = 0,
  distance = 18,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { y: distance }}
      whileInView={reduceMotion ? undefined : { y: 0 }}
      viewport={{ once: true, amount: 0.24 }}
      transition={{ duration: 0.56, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

const rukaDemoEmbedUrl = "https://prueba.ruka.ai/?embed=1&source=landing-v2";

const coverSources: Array<[string, LucideIcon]> = [
  ["SII", ReceiptText],
  ["POS", Store],
  ["Banco", Banknote],
  ["ERP", Database],
  ["Planillas", FileSpreadsheet],
  ["Otros", Layers3],
];

const coverOutcomes = [
  "Compras registradas",
  "Conciliaciones ejecutadas",
  "Margen al día",
  "Sistemas actualizados",
] as const;

const coverOutputPaths = [
  "M858 154 C920 154, 902 58, 952 58",
  "M858 176 C918 176, 908 140, 952 140",
  "M858 198 C918 198, 908 222, 952 222",
  "M858 220 C920 220, 902 304, 952 304",
] as const;

type EcosystemItem = {
  name: string;
  image?: string;
  width?: number;
  height?: number;
  icon?: LucideIcon;
  logoSurface?: "dark";
  logoSize?: "compact" | "medium";
  showName?: boolean;
};

type EcosystemGroup = {
  category: string;
  description: string;
  items: readonly EcosystemItem[];
};

const ecosystemGroups: readonly EcosystemGroup[] = [
  {
    category: "Facturación y documentos",
    description: "Emisión, recepción y descarga de documentos tributarios.",
    items: [
      { name: "SII", image: "/integrations/sii.jpg?v=2" },
      { name: "Ingefactura", image: "/integrations/ingefactura.png?v=2" },
      { name: "eBill", image: "/integrations/ebill.png?v=2", width: 128, height: 128, showName: true },
      { name: "iDTECloud", image: "/integrations/idtecloud.png?v=2", width: 998, height: 264, logoSurface: "dark" },
      { name: "DTEiGlobal", image: "/integrations/dteiglobal.png?v=2", width: 180, height: 180, showName: true },
      { name: "Facturacion.cl", image: "/integrations/facturacion.png?v=2" },
    ],
  },
  {
    category: "Gestión y contabilidad",
    description: "Información contable, compras, pagos y gestión operacional.",
    items: [
      { name: "Defontana", image: "/integrations/defontana.svg?v=2" },
      { name: "Nubox", image: "/integrations/nubox.svg?v=2" },
      { name: "Chipax", image: "/integrations/chipax.png?v=2" },
      { name: "KAME", image: "/integrations/kame.png?v=1" },
      { name: "SAP", image: "/integrations/sap.svg?v=1", width: 412, height: 204, logoSize: "compact" },
      { name: "Bancos", icon: Landmark },
      { name: "ERP propio", icon: Database },
    ],
  },
  {
    category: "Ventas y POS",
    description: "Ventas, productos, locales, precios y movimientos de stock.",
    items: [
      { name: "Toteat", image: "/integrations/toteat.svg?v=2", width: 71, height: 18, logoSize: "medium" },
      { name: "Fudo", image: "/integrations/fudo.svg?v=2" },
      { name: "Justo", image: "/integrations/justo.svg?v=2" },
      { name: "Bsale", image: "/integrations/bsale.png?v=3" },
    ],
  },
  {
    category: "Archivos y sistemas propios",
    description: "Fuentes que hoy viven fuera de una integración estándar.",
    items: [
      { name: "Excel", icon: FileSpreadsheet },
      { name: "CSV", icon: FileSpreadsheet },
      { name: "XML", icon: FileCode2 },
      { name: "PDF", icon: FileText },
      { name: "Email", icon: Mail },
      { name: "API", icon: Braces },
    ],
  },
] as const;

const plans = pricingPlans.slice(0, 3).map((plan) => ({
  ...plan,
  volume: plan.capacity,
}));

const faqItems = landingV2Seo.faq;

export default function LandingV2() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.hash]);

  return (
    <LazyMotion features={loadLandingMotion}>
      <div className="min-h-[100dvh] bg-[#fbfcff] text-[#171827]">
        <ScrollProgress />
        <LandingV2Seo />

        <Navbar
          primaryAction={{ label: CTA_LABEL, path: "/register" }}
          showLogin={false}
        />
        <main>
          <Hero reduceMotion={reduceMotion} />
          <SocialProofSection />
          <OperationalGapSection />
          <WorkSection reduceMotion={reduceMotion} primaryPath="/one" />
          <ProductDemoSection reduceMotion={reduceMotion} />
          <IntegrationsSection />
          <PricingSection />
          <SupportersSection />
          <FAQAndCTASection />
        </main>
        <Footer />
      </div>
    </LazyMotion>
  );
}

function Hero({ reduceMotion }: { reduceMotion: boolean | null }) {
  return (
    <section
      className="relative overflow-hidden bg-[#fbfcff] px-5 pb-14 pt-28 sm:px-8 sm:pb-20 md:pt-32 lg:min-h-[100dvh] lg:pb-16"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(23, 24, 39, 0.018) 1px, transparent 1px), linear-gradient(180deg, rgba(23, 24, 39, 0.018) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
      }}
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        <motion.div
          className="mx-auto max-w-7xl text-center"
          initial={reduceMotion ? false : { y: 16 }}
          animate={reduceMotion ? undefined : { y: 0 }}
          transition={{ duration: 0.55, ease: easeOut }}
        >
          <motion.p
            className="group mx-auto inline-flex items-center gap-2 rounded-full border border-[#dce3f2] bg-white px-4 py-2 text-sm font-semibold text-[#555b6e]"
            whileHover={reduceMotion ? undefined : { y: -2, borderColor: "rgba(78,102,233,0.38)" }}
            transition={{ duration: 0.2, ease: easeOut }}
          >
            <Sparkles className="h-4 w-4 text-primary transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110" />
            <span>Agentes IA que trabajan sobre tus sistemas</span>
          </motion.p>
          <h1 className="mx-auto mt-7 max-w-6xl text-balance text-3xl font-semibold leading-[1.04] tracking-[-0.035em] text-[#171827] sm:text-5xl lg:text-[3.35rem] xl:text-[3.75rem] 2xl:text-[3.85rem]">
            <motion.span className="block" initial={reduceMotion ? false : { y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.52, delay: 0.05, ease: easeOut }}>Tu empresa ya tiene los sistemas.</motion.span>
            <motion.span className="block" initial={reduceMotion ? false : { y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.52, delay: 0.13, ease: easeOut }}>Ruka hace el trabajo que queda entre medio.</motion.span>
          </h1>
          <p className="mx-auto mt-6 max-w-4xl text-pretty text-lg leading-8 text-[#555b6e] sm:text-xl sm:leading-9">
            Conecta la información de tu SII, ERP, POS, bancos y otras plataformas para automatizar el trabajo operativo que tu equipo todavía hace manualmente.
          </p>
        </motion.div>

        <motion.div
          className="mx-auto mt-9 flex max-w-7xl flex-col items-center justify-center gap-3 sm:flex-row sm:items-start"
          initial={reduceMotion ? false : { y: 12 }}
          animate={reduceMotion ? undefined : { y: 0 }}
          transition={{ duration: 0.46, delay: 0.12, ease: easeOut }}
        >
          <motion.div className="flex w-full flex-col items-center gap-2 sm:w-auto" whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
            <Button asChild className="h-12 w-full rounded-full bg-primary px-4 text-sm font-semibold text-white shadow-none transition-transform duration-150 ease-out hover:bg-primary/90 active:scale-[0.97] sm:w-auto sm:px-6 sm:text-base">
              <Link to="/register">
                {CTA_LABEL}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <p className="text-xs font-medium text-[#6a7184]">Cuéntanos tu proceso · Sin compromiso</p>
          </motion.div>
          <a
            href="#demo"
            className="group inline-flex h-12 w-full items-center justify-center rounded-full border border-[#dce3f2] bg-white px-6 text-base font-semibold text-[#171827] transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/30 hover:bg-[#f7f9ff] active:scale-[0.97] sm:w-auto"
          >
            Probar Ruka
            <ArrowDown className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-y-1" aria-hidden="true" />
          </a>
        </motion.div>

        <motion.div
          className="mt-10 sm:mt-14"
          initial={reduceMotion ? false : { y: 20 }}
          animate={reduceMotion ? undefined : { y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease: easeOut }}
        >
          <CoverSystemMap reduceMotion={reduceMotion} />
        </motion.div>
      </div>
    </section>
  );
}

function CoverSystemMap({ reduceMotion }: { reduceMotion: boolean | null }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(mapRef);
  const [animationStep, setAnimationStep] = useState(1);

  useEffect(() => {
    if (reduceMotion || !inView) return undefined;

    const finalStep = coverOutcomes.length * 2;
    const isProcessing = animationStep % 2 === 1;
    const timeout = window.setTimeout(
      () => setAnimationStep((current) => (current === finalStep ? 0 : current + 1)),
      animationStep === 0 ? 450 : isProcessing ? 650 : animationStep === finalStep ? 1600 : 750,
    );

    return () => window.clearTimeout(timeout);
  }, [animationStep, inView, reduceMotion]);

  const visibleCount = reduceMotion ? coverOutcomes.length : Math.ceil(animationStep / 2);
  const processingIndex = !reduceMotion && animationStep % 2 === 1 ? Math.floor(animationStep / 2) : -1;

  return (
    <div ref={mapRef} className="cover-system-map" data-in-view={inView}>
      <svg className="cover-flow-lines" width={1240} height={360} viewBox="0 0 1240 360" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <marker id="cover-input-arrow" markerHeight="10" markerUnits="userSpaceOnUse" markerWidth="12" orient="auto" refX="10" refY="5">
            <path className="cover-input-arrow-path" d="M1 1 L10 5 L1 9" />
          </marker>
          <marker id="cover-output-arrow" markerHeight="14" markerUnits="userSpaceOnUse" markerWidth="16" orient="auto" refX="14" refY="7">
            <path className="cover-output-arrow-path" d="M2 2 L14 7 L2 12" />
          </marker>
        </defs>

        <g className="cover-input-flow">
          <path markerEnd="url(#cover-input-arrow)" d="M88 76 C184 76, 276 150, 416 154" />
          <path markerEnd="url(#cover-input-arrow)" d="M222 76 C308 76, 314 150, 416 164" />
          <path markerEnd="url(#cover-input-arrow)" d="M88 180 C196 180, 292 176, 416 176" />
          <path markerEnd="url(#cover-input-arrow)" d="M222 180 C314 180, 326 181, 416 186" />
          <path markerEnd="url(#cover-input-arrow)" d="M88 284 C196 284, 278 214, 416 198" />
          <path markerEnd="url(#cover-input-arrow)" d="M222 284 C316 284, 326 218, 416 208" />
        </g>

        <g className="cover-output-flow">
          {coverOutputPaths.map((path, index) => (
            <path
              key={path}
              className={index < visibleCount ? "is-visible" : undefined}
              markerEnd="url(#cover-output-arrow)"
              d={path}
            />
          ))}
        </g>
      </svg>

      <div className="cover-sources" role="group" aria-label="Fuentes de datos">
        {coverSources.map(([label, Icon], index) => (
          <SourceTile key={label} icon={Icon} label={label} index={index} reduceMotion={reduceMotion} />
        ))}
      </div>
      <div className="cover-layer">
        <img
          className="cover-platform-asset"
          src="/assets/ruka-digital-operator-hero.webp"
          width={1200}
          height={686}
          alt=""
          aria-hidden="true"
          srcSet="/assets/ruka-digital-operator-hero-small.webp 760w, /assets/ruka-digital-operator-hero.webp 1200w"
          sizes="(max-width: 419px) calc(100vw - 40px), (max-width: 1023px) 380px, 462px"
        />
      </div>
      <div className="cover-outcomes" role="group" aria-label="Trabajo completado por Ruka">
        <AnimatePresence initial={false}>
          {coverOutcomes.slice(0, visibleCount).map((label, index) => (
            <OutcomeTile key={label} isProcessing={processingIndex === index} label={label} reduceMotion={reduceMotion} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SourceTile({ icon: Icon, label, index, reduceMotion }: { icon: LucideIcon; label: string; index: number; reduceMotion: boolean | null }) {
  return (
    <motion.div className="cover-input" initial={reduceMotion ? false : { opacity: 0.7, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} whileHover={reduceMotion ? undefined : { y: -4, scale: 1.03 }} transition={{ duration: 0.36, delay: reduceMotion ? 0 : 0.18 + index * 0.045, ease: easeOut }}>
      <Icon size={32} />
      <span>{label}</span>
    </motion.div>
  );
}

function OutcomeTile({
  label,
  isProcessing,
  reduceMotion,
}: {
  label: string;
  isProcessing: boolean;
  reduceMotion: boolean | null;
}) {
  return (
    <motion.div
      className={`cover-outcome${isProcessing ? " is-processing" : ""}`}
      role="group"
      aria-label={isProcessing ? `Procesando: ${label}` : label}
      initial={reduceMotion ? false : { y: 8 }}
      animate={{ y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: easeOut }}
    >
      <span className="cover-outcome-status" aria-hidden="true">
        {isProcessing ? <LoaderCircle className="cover-outcome-spinner" size={24} /> : <CheckCircle2 size={24} />}
      </span>
      <motion.span
        key={isProcessing ? "processing" : label}
        className="cover-outcome-label"
        aria-hidden="true"
        initial={reduceMotion ? false : { y: 4 }}
        animate={{ y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2, ease: easeOut }}
      >
        {isProcessing ? "Procesando..." : label}
      </motion.span>
    </motion.div>
  );
}

function SocialProofSection() {
  const reduceMotion = useReducedMotion();
  const marqueeRef = useRef<HTMLDivElement>(null);
  const inView = useInView(marqueeRef);

  return (
    <section aria-labelledby="social-proof-title" className="border-y border-[#dce3f2] bg-white py-12 sm:py-16">
      <Reveal className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2
          id="social-proof-title"
          className="mx-auto max-w-4xl text-balance text-center text-3xl font-semibold leading-[1.12] tracking-[-0.035em] text-[#171827] sm:text-4xl"
        >
          Ruka ya procesa millones de registros operativos para cientos de empresas.
        </h2>
      </Reveal>

      <div ref={marqueeRef} data-in-view={inView} className="social-proof-marquee mt-9">
        <div className="social-proof-track">
          <div className="social-proof-logo-group">
            {customerLogos.map((logo) => (
              <CustomerLogo key={logo.name} logo={logo} />
            ))}
          </div>
          <div className="social-proof-logo-group" aria-hidden="true">
            {customerLogos.map((logo) => (
              <CustomerLogo key={`duplicate-${logo.name}`} logo={logo} decorative />
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl px-5 sm:px-8">
        <div className="grid border-y border-[#dce3f2] lg:grid-cols-[1.38fr_0.62fr]">
          <motion.figure className="flex min-h-72 flex-col justify-between py-8 sm:py-10 lg:border-r lg:border-[#dce3f2] lg:pr-12" initial={reduceMotion ? false : { x: -12 }} whileInView={reduceMotion ? undefined : { x: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.5, ease: easeOut }}>
            <blockquote className="max-w-4xl text-pretty text-2xl font-semibold leading-[1.35] tracking-[-0.025em] text-[#171827] sm:text-3xl">
              “Información inmediata de volúmenes de compra, evolución de precios y control de pagos. Ahorro de HH en planillas.”
            </blockquote>
            <figcaption className="mt-9 flex items-center gap-4 text-sm">
              <motion.span className="h-px w-9 flex-none origin-left bg-primary" aria-hidden="true" initial={reduceMotion ? false : { scaleX: 0 }} whileInView={reduceMotion ? undefined : { scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.12, ease: easeOut }} />
              <span className="grid gap-0.5">
                <strong className="font-semibold text-[#171827]">Hernan Sugg</strong>
                <span className="font-medium text-[#555b6e]">Socio, Barbazul</span>
              </span>
            </figcaption>
          </motion.figure>
          <dl className="grid grid-cols-2 border-t border-[#dce3f2] lg:grid-cols-1 lg:border-t-0">
            <motion.div className="flex min-h-36 flex-col justify-center py-7 pr-5 sm:min-h-40 sm:py-8 lg:pl-10 lg:pr-0" initial={reduceMotion ? false : { y: 10 }} whileInView={reduceMotion ? undefined : { y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.08, ease: easeOut }}>
              <dd className="text-4xl font-semibold tracking-[-0.04em] text-primary sm:text-5xl">+300</dd>
              <dt className="mt-2 max-w-40 text-sm font-semibold leading-5 text-[#555b6e]">empresas operando con Ruka</dt>
            </motion.div>
            <motion.div className="flex min-h-36 flex-col justify-center border-l border-[#dce3f2] py-7 pl-5 sm:min-h-40 sm:py-8 lg:border-l-0 lg:border-t lg:pl-10" initial={reduceMotion ? false : { y: 10 }} whileInView={reduceMotion ? undefined : { y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.16, ease: easeOut }}>
              <dd className="text-4xl font-semibold tracking-[-0.04em] text-primary sm:text-5xl">+5M</dd>
              <dt className="mt-2 max-w-40 text-sm font-semibold leading-5 text-[#555b6e]">registros operativos procesados</dt>
            </motion.div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function CustomerLogo({ logo, decorative = false }: { logo: (typeof customerLogos)[number]; decorative?: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="social-proof-logo"
      title={decorative ? undefined : logo.name}
      whileHover={decorative || reduceMotion ? undefined : { y: -4, scale: 1.04 }}
      transition={{ duration: 0.2, ease: easeOut }}
    >
      <img
        src={logo.image}
        width={logo.width}
        height={logo.height}
        decoding="async"
        alt={decorative ? "" : logo.name}
        loading="lazy"
        className={`social-proof-logo-image ${logo.className}`}
      />
    </motion.div>
  );
}

function ProductDemoSection({ reduceMotion }: { reduceMotion: boolean | null }) {
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  return (
    <section id="demo" className="scroll-mt-24 bg-[#f4f6fb] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-primary-strong">Ruka en acción</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#171827] sm:text-5xl">
            No te lo imagines. Pruébalo.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-8 text-[#555b6e]">
            Explora una operación de ejemplo y ve cómo Ruka organiza compras, costos, proveedores y otra información operacional.
          </p>
        </Reveal>

        <motion.div
          className="mt-10 overflow-hidden rounded-2xl bg-white ring-1 ring-[#d7ddea] sm:mt-12"
          initial={reduceMotion ? false : { y: 18 }}
          whileInView={reduceMotion ? undefined : { y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: easeOut }}
          whileHover={reduceMotion || isDemoOpen ? undefined : { y: -4 }}
        >
          <div className="flex h-11 items-center justify-between border-b border-[#e3e7f0] bg-[#fafbfe] px-4 sm:px-5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {["#ff6b6b", "#f3c44d", "#39c780"].map((color, index) => (
                <motion.span key={color} className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} whileHover={reduceMotion ? undefined : { scale: 1.35 }} transition={{ duration: 0.16, delay: index * 0.02 }} />
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#6a7184]">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
              prueba.ruka.ai
            </div>
          </div>

          <div
            className={`relative w-full overflow-hidden bg-[#eef1ff] ${
              reduceMotion ? "" : "transition-[height] duration-500 ease-out"
            } ${
              isDemoOpen
                ? "h-[75dvh] min-h-[32rem] max-h-[48rem] md:h-[75dvh] md:min-h-[700px] md:max-h-[750px]"
                : "aspect-[16/10]"
            }`}
          >
            {isDemoOpen ? (
              <iframe
                src={rukaDemoEmbedUrl}
                title="Demo interactiva de Ruka"
                loading="lazy"
                allow="clipboard-write"
                className="absolute inset-0 h-full w-full border-0 bg-white"
              />
            ) : (
              <button
                type="button"
                className="group absolute inset-0 block h-full w-full overflow-hidden bg-[#eef1ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                onClick={() => setIsDemoOpen(true)}
                aria-label="Abrir demo interactiva de Ruka"
              >
                <img
                  src="/assets/ruka-platform-insights.webp"
                  width={1511}
                  height={857}
                  loading="lazy"
                  decoding="async"
                  alt="Vista de una operación de ejemplo dentro de Ruka"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.01]"
                />
                <span className="absolute inset-0 bg-[#171827]/20 transition-colors duration-300 group-hover:bg-[#171827]/14" aria-hidden="true" />
                <span className="absolute inset-0 flex items-center justify-center p-5">
                  <span className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-white px-5 text-sm font-semibold text-[#171827] shadow-[0_6px_8px_rgba(23,24,39,0.12)] transition-transform duration-200 group-hover:scale-[1.03] sm:px-7 sm:text-base">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white transition-transform duration-200 group-hover:scale-110">
                      <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                    </span>
                    Abrir demo interactiva
                  </span>
                </span>
              </button>
            )}
          </div>
        </motion.div>

        <Reveal className="mt-7 flex flex-col gap-4 border-t border-[#dce1eb] pt-6 sm:flex-row sm:items-center sm:justify-between" delay={0.08} distance={10}>
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#171827]">¿Te imaginas Ruka sobre tu propia operación?</h3>
            <p className="mt-1 text-sm leading-6 text-[#555b6e]">Cuéntanos qué proceso manual quieres dejar de hacer.</p>
          </div>
          <Button asChild variant="ghost" className="group h-11 w-fit flex-none justify-start rounded-full px-0 font-semibold text-primary-strong hover:bg-transparent hover:text-primary-strong">
            <Link to="/register">
              {CTA_LABEL}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

function IntegrationsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="integraciones" className="scroll-mt-24 overflow-hidden bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="max-w-4xl">
          <h2 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#171827] sm:text-5xl">
            Trabajamos donde ya vive tu operación.
          </h2>
          <p className="mt-5 max-w-3xl text-pretty text-lg leading-8 text-[#555b6e]">
            Sistemas de gestión, facturadores, POS, bancos, archivos o desarrollos propios. Conectamos lo que Ruka necesita sin pedirte que cambies los sistemas que ya usas.
          </p>
        </Reveal>

        <div className="mt-12 border-y border-[#dce1eb]">
          {ecosystemGroups.map((group, index) => (
            <EcosystemRail key={group.category} group={group} reverse={index % 2 === 1} />
          ))}
        </div>

        <motion.p className="mt-7 text-sm font-medium text-[#555b6e]" initial={reduceMotion ? false : { x: -8 }} whileInView={reduceMotion ? undefined : { x: 0 }} viewport={{ once: true }} transition={{ duration: 0.42, ease: easeOut }}>
          <span className="font-semibold text-[#171827]">¿No aparece tu sistema?</span> Probablemente también podamos conectarlo.
        </motion.p>
        <Link to="/integraciones" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Ver integraciones
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function EcosystemRail({ group, reverse }: { group: EcosystemGroup; reverse: boolean }) {
  const reduceMotion = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const inView = useInView(railRef);
  const repeatedItems = [...group.items, ...group.items];

  return (
    <motion.div className="grid border-b border-[#dce1eb] last:border-b-0 lg:grid-cols-[18rem_minmax(0,1fr)]" initial={reduceMotion ? false : { x: reverse ? 14 : -14 }} whileInView={reduceMotion ? undefined : { x: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.48, ease: easeOut }}>
      <div className="flex flex-col justify-center bg-[#f7f8fc] px-5 py-5 sm:px-7 lg:min-h-32 lg:border-r lg:border-[#dce1eb]">
        <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#171827]">{group.category}</h3>
        <p className="mt-1.5 max-w-xs text-sm leading-6 text-[#646b7d]">{group.description}</p>
      </div>
      <div
        ref={railRef}
        data-in-view={inView}
        className="integration-rail relative flex min-h-24 items-center overflow-hidden bg-white py-4 lg:min-h-32"
        role="group"
        aria-label={`${group.category}: ${group.items.map((item) => item.name).join(", ")}`}
      >
        <div className={`integration-rail-track ${reverse ? "integration-rail-track-reverse" : ""}`} aria-hidden="true">
          {repeatedItems.map((item, index) => {
            const ItemIcon = item.icon;

            return (
              <div
                key={`${group.category}-${item.name}-${index}`}
                className={`integration-chip ${ItemIcon ? "integration-chip-generic" : "integration-chip-product"} ${
                  index >= group.items.length ? "integration-chip-duplicate" : ""
                }`}
                aria-hidden={index >= group.items.length || undefined}
              >
                {item.image ? (
                  <>
                    <span className={item.logoSurface === "dark" ? "integration-logo-surface-dark" : undefined}>
                      <img
                        src={item.image}
                        width={item.width}
                        height={item.height}
                        alt={item.showName ? "" : `Logo de ${item.name}`}
                        loading="lazy"
                        className={`integration-logo-image ${
                          item.logoSize === "medium"
                            ? "integration-logo-image-medium"
                            : item.logoSize === "compact"
                              ? "integration-logo-image-compact"
                              : ""
                        }`}
                        decoding="async"
                      />
                    </span>
                    {item.showName && <span className="integration-product-label">{item.name}</span>}
                  </>
                ) : ItemIcon ? (
                  <ItemIcon className="integration-chip-icon" strokeWidth={1.7} aria-hidden="true" />
                ) : null}
                {ItemIcon && <span>{item.name}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function PricingSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="precios" className="scroll-mt-24 bg-[#f4f6fb] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="max-w-3xl">
          <h2 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#171827] sm:text-5xl">
            El plan depende de tu volumen.
          </h2>
          <p className="mt-5 max-w-2xl text-pretty text-lg leading-8 text-[#555b6e]">
            Todos los planes tienen las mismas capacidades. Lo que cambia es cuánto procesa Ruka cada mes.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan) => {
            const isFeatured = "featured" in plan && plan.featured === true;

            return (
              <motion.article
                key={plan.name}
                className={`relative flex min-h-[17rem] flex-col rounded-2xl p-6 sm:p-8 ${
                  isFeatured
                    ? "bg-primary text-white ring-1 ring-primary"
                    : "border border-[#d7ddea] bg-white text-[#171827]"
                }`}
                initial={reduceMotion ? false : { y: 22 }}
                whileInView={reduceMotion ? undefined : { y: 0 }}
                whileHover={reduceMotion ? undefined : { y: -6, scale: 1.01 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.46, delay: reduceMotion ? 0 : plans.indexOf(plan) * 0.07, ease: easeOut }}
              >
                <div className="flex min-h-8 items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold tracking-[-0.02em]">{plan.name}</h3>
                  {isFeatured && (
                    <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-primary">Más elegido</span>
                  )}
                </div>

                <p className="mt-9 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">{plan.price}</span>
                  <span className={`text-sm font-medium ${isFeatured ? "text-white" : "text-[#6a7184]"}`}>/ mes</span>
                </p>

                <div className={`mt-8 border-t pt-6 ${isFeatured ? "border-white/[0.2]" : "border-[#dce1eb]"}`}>
                  <p className="text-base font-semibold">{plan.volume}</p>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-[#d7ddea] bg-white px-5 py-4 lg:flex-row lg:items-center">
          <p className="flex-none text-sm font-semibold text-[#171827]">Todos incluyen</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[#555b6e]" aria-label="Capacidades incluidas en todos los planes">
            {["Procesamiento de documentos", "Integraciones", "Reglas y homologación"].map((capability) => (
              <motion.li key={capability} className="flex items-center gap-2" initial={reduceMotion ? false : { x: -6 }} whileInView={reduceMotion ? undefined : { x: 0 }} viewport={{ once: true }} transition={{ duration: 0.34, delay: reduceMotion ? 0 : 0.05 + ["Procesamiento de documentos", "Integraciones", "Reglas y homologación"].indexOf(capability) * 0.06, ease: easeOut }}>
                <motion.span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" initial={reduceMotion ? false : { scale: 0 }} whileInView={reduceMotion ? undefined : { scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.24, ease: easeOut }} />
                {capability}
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.div className="relative isolate mt-12 overflow-hidden rounded-2xl bg-[#03040a] text-[#f1f3fa]" initial={reduceMotion ? false : { y: 18 }} whileInView={reduceMotion ? undefined : { y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.5, ease: easeOut }}>
          <img
            src="/one/field-poster.webp"
            alt=""
            aria-hidden="true"
            width={1600}
            height={1000}
            loading="lazy"
            className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-right opacity-80"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(3,4,10,0.95)_0%,rgba(3,4,10,0.8)_55%,rgba(3,4,10,0.3)_100%)] lg:bg-[linear-gradient(90deg,rgba(3,4,10,0.98)_0%,rgba(3,4,10,0.9)_45%,rgba(3,4,10,0.1)_100%)]" />
          <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:p-12">
            <div>
              <p className="text-sm font-semibold text-[#a5b3fb]">Ruka One</p>
              <h3 className="mt-3 max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
                ¿Necesitas algo más personalizado?
              </h3>
              <p className="mt-5 max-w-2xl text-pretty text-lg leading-8 text-[#c3c8d8]">
                Con Ruka One, hacemos funcionar los procesos que hoy frenan tu empresa. Los implementamos sobre tus sistemas, acompañamos su operación y medimos su impacto.
              </p>
            </div>
            <div className="flex flex-col items-start lg:items-end">
              <Button asChild className="group h-[52px] w-full rounded-xl bg-primary px-6 font-semibold text-white shadow-none hover:bg-primary/90 focus-visible:ring-[#a5b3fb] focus-visible:ring-offset-[#03040a] motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98] sm:w-fit">
                <Link to="/one">
                  Conocer Ruka One
                  <ArrowRight className="ml-2 h-4 w-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const supporters = [
  {
    name: "Microsoft",
    logo: "/microsoft2.png",
    width: 1644,
    height: 351,
    className: "w-[13rem] sm:w-[15rem]",
  },
  {
    name: "500 Global",
    logo: "/500logo.png",
    width: 350,
    height: 351,
    className: "w-[4.75rem] sm:w-[5.25rem]",
  },
  {
    name: "Start-Up Chile",
    logo: "/supporters/startup-chile.svg",
    width: 254,
    height: 23,
    className: "w-[13.5rem] sm:w-[15rem]",
  },
  {
    name: "CORFO",
    logo: "/logocorfo.png",
    width: 500,
    height: 146,
    className: "w-[12.5rem] sm:w-[14rem]",
  },
] as const;

function SupportersSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="apoyo" aria-labelledby="supporters-title" className="border-y border-[#e3e7f0] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.h2 id="supporters-title" className="text-center text-lg font-medium tracking-[-0.01em] text-[#555b6e] sm:text-xl" initial={reduceMotion ? false : { y: 8 }} whileInView={reduceMotion ? undefined : { y: 0 }} viewport={{ once: true }} transition={{ duration: 0.42, ease: easeOut }}>
          Con el apoyo de
        </motion.h2>

        <ul className="mx-auto mt-10 grid max-w-6xl grid-cols-1 items-center sm:mt-12 lg:grid-cols-4" aria-label="Organizaciones que apoyan a Ruka">
          {supporters.map((supporter, index) => (
            <motion.li
              key={supporter.name}
              className={`flex min-h-28 items-center justify-center px-6 py-7 sm:min-h-32 sm:py-8 ${
                index > 0 ? "border-t border-[#e8ebf2] lg:border-l lg:border-t-0" : ""
              }`}
              initial={reduceMotion ? false : { y: 10 }}
              whileInView={reduceMotion ? undefined : { y: 0 }}
              whileHover={reduceMotion ? undefined : { y: -3 }}
              viewport={{ once: true }}
              transition={{ duration: 0.38, delay: reduceMotion ? 0 : index * 0.06, ease: easeOut }}
            >
              <img
                src={supporter.logo}
                width={supporter.width}
                height={supporter.height}
                alt={supporter.name}
                loading="lazy"
                className={`h-auto max-h-20 object-contain grayscale opacity-45 transition-[opacity,transform] duration-200 hover:scale-[1.03] hover:opacity-65 ${supporter.className}`}
              />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FAQAndCTASection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="faq" className="bg-white pb-20 pt-20 sm:pb-28 sm:pt-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <Reveal>
            <h2 className="max-w-lg text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#171827] sm:text-5xl">
              Preguntas antes de poner Ruka a trabajar.
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-8 text-[#555b6e]">
              Lo que normalmente nos preguntan antes de automatizar un proceso.
            </p>
          </Reveal>
          <Accordion type="single" collapsible className="grid gap-3">
            {faqItems.map((item, index) => (
              <motion.div key={item.question} initial={reduceMotion ? false : { x: 12 }} whileInView={reduceMotion ? undefined : { x: 0 }} viewport={{ once: true, amount: 0.55 }} transition={{ duration: 0.36, delay: reduceMotion ? 0 : Math.min(index, 4) * 0.04, ease: easeOut }} whileHover={reduceMotion ? undefined : { x: 3 }}>
                <AccordionItem value={`faq-${index}`} className="rounded-2xl border border-[#dce3f2] bg-[#fbfcff] px-5 transition-colors duration-200 hover:border-primary/25 hover:bg-white [&>[role=region][data-state=closed]]:hidden">
                  <AccordionTrigger className="text-left text-base font-semibold text-[#171827] hover:text-primary hover:no-underline sm:text-lg">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent forceMount className="text-base leading-7 text-[#555b6e]">{item.answer}</AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </div>

        <motion.div className="mt-16 overflow-hidden rounded-2xl bg-[#eef1ff] p-6 sm:p-10 lg:p-14" initial={reduceMotion ? false : { y: 18 }} whileInView={reduceMotion ? undefined : { y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.52, ease: easeOut }}>
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h2 className="max-w-4xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#171827] sm:text-5xl">
                ¿Qué trabajo sigue haciendo manualmente tu equipo?
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-[#555b6e]">Muéstranos el proceso. Te mostramos cómo lo operaría Ruka.</p>
            </div>
            <div className="flex flex-col items-start gap-3 lg:items-end">
              <Button asChild className="group h-12 w-full rounded-full bg-primary px-4 text-sm font-semibold text-white shadow-none transition-transform duration-150 hover:-translate-y-0.5 hover:bg-primary/90 active:scale-[0.97] sm:w-auto sm:px-6 sm:text-base">
                <Link to="/register">
                  {CTA_LABEL}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Button>
              <p className="flex items-center gap-2 text-sm font-semibold text-[#555b6e]">
                <UsersRound className="h-4 w-4 text-primary" />
                30 min · Sin compromiso
              </p>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
