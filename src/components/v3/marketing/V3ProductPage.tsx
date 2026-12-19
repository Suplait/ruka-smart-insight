import "@/styles/v3/faq.css";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode, SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { V3Scene, type V3SceneKind } from "@/components/v3/marketing/V3Scene";
import { V3Close } from "@/components/v3/sections/V3Close";
import { V3CtaBlock } from "@/components/v3/ui/V3Button";
import { V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { V3_ACTORS, type V3Actor } from "@/content/v3/portal";
import { productResources } from "@/content/productResources";
import { productLinks } from "@/content/siteNavigation";
import { organizationId } from "@/utils/structuredData";
import { trackV3, type V3Objective } from "@/utils/v3Onboarding";

export type V3ProductFaq = { question: string; answer: string };

export type V3ProductPageContent = {
  path: string;
  name: string;
  title: string;
  description: string;
  /** The H1 as one string; `h1Accent` is its closing phrase, set in the accent. */
  h1: string;
  h1Accent?: string;
  lead: string;
  /** What changes, in one sentence: the statement of «En la práctica». */
  promise: string;
  outcomes: readonly { title: string; description: string }[];
  flowTitle: string;
  flowLead: string;
  /** Who does each step: the agent, the visitor or the AI (the portal's own actors). */
  flow: readonly { actor?: V3Actor; number?: string; title: string; description: string }[];
  /** What the task needs from the business. */
  needs: readonly string[];
  /** Where the task ends: the honest limit. */
  limit: string;
  faqs: readonly V3ProductFaq[];
  image?: string;
  imageAlt?: string;
  /** The landing's scene that shows the product. */
  scene: V3SceneKind;
  /** The task the self-onboarding opens on. Omit for a module without a task of its own. */
  objective?: V3Objective;
  /** Category of the Service entity. */
  category?: string;
};

/** One line per product: the cards of «Sigue con» and the related links. */
export const V3_PRODUCT_SUMMARIES: Record<string, string> = {
  "/productos/registro-de-compras": "Tus facturas del SII y de tu facturador, en una sola bandeja.",
  "/productos/conciliacion-automatica": "Cada factura contra lo que llegó y el precio que acordaste.",
  "/productos/cuentas-por-pagar": "La nómina para tu banco, solo con lo que sí se puede pagar.",
  "/productos/panel-control": "Cuánto cuesta y cuánto te deja cada producto.",
  "/productos/stock": "Lo que debería haber en tu bodega, contra lo que cuentas.",
  "/productos/facturacion-electronica": "Facturas, boletas, notas y guías con tu catálogo.",
};

const numeral = (index: number) => String(index + 1).padStart(2, "0");
const stagger = (index: number) => ({ "--v3-i": index }) as CSSProperties;

/** «En esta página» of every product page. */
export const V3_PRODUCT_ANCHORS = [
  { id: "como-funciona", label: "Cómo funciona" },
  { id: "en-la-practica", label: "En la práctica" },
  { id: "preguntas", label: "Preguntas" },
  { id: "empezar", label: "Empezar gratis" },
] as const;

function H1({ text, accent }: { text: string; accent?: string }) {
  if (!accent || !text.endsWith(accent)) return <>{text}</>;
  return (
    <>
      {text.slice(0, -accent.length).trimEnd()} <em className="v3-accent">{accent}</em>
    </>
  );
}

/** Breadcrumb in the page, the same trail the BreadcrumbList carries. */
function Trail({ name }: { name: string }) {
  return (
    <nav aria-label="Ruta" className="v3-mkt-trail">
      <ol>
        <li>
          <Link to="/" className="v3-mkt-trail__link">
            Ruka
          </Link>
        </li>
        <li aria-current="page">{name}</li>
      </ol>
    </nav>
  );
}

type HeroProps = {
  name: string;
  h1: string;
  h1Accent?: string;
  lead: string;
  objective?: V3Objective;
  scene: V3SceneKind;
  /** Where «Ver cómo funciona» points. */
  more?: { href: string; label: string };
  /** A short line under the action (conditions of the product). */
  note?: ReactNode;
  /** The offer beside the action: with the starting price (default) or only the trial. */
  offer?: "responsive" | "short";
};

/** The first screen of a page of the site: trail, H1, lead and the action on the left; the product under its light. */
export function V3PageHero({ name, h1, h1Accent, lead, objective, scene, more, note, offer = "responsive" }: HeroProps) {
  return (
    <section id="inicio" data-v3-section="inicio" aria-labelledby="inicio-title" className="v3-mkt-hero">
      <div className="v3-container v3-mkt-hero__grid">
        <div className="v3-mkt-hero__copy">
          <div className="v3-enter" style={stagger(0)}>
            <Trail name={name} />
          </div>
          <h1 id="inicio-title" className="v3-h1 v3-mkt-hero__title v3-enter" style={stagger(1)}>
            <H1 text={h1} accent={h1Accent} />
          </h1>
          <p className="v3-lead v3-mkt-hero__lead v3-enter" style={stagger(2)}>
            {lead}
          </p>
          <div className="v3-enter" style={stagger(3)}>
            <V3CtaBlock location="product_hero" size="lg" objective={objective} offer={offer} note={note}>
              {more ? (
                <a href={more.href} className="v3-link v3-mkt-hero__more">
                  {more.label}
                </a>
              ) : null}
            </V3CtaBlock>
          </div>
        </div>
        <div className="v3-mkt-hero__stage">
          <V3Scene scene={scene} />
        </div>
      </div>
    </section>
  );
}

/** Three results under the hero, one line each. */
export function V3Outcomes({ items, label }: { items: readonly { title: string; description: string }[]; label: string }) {
  return (
    <section aria-label={label} className="v3-mkt-outcomes">
      <ul className="v3-container v3-mkt-outcomes__list">
        {items.map((item, index) => (
          <li key={item.title} data-v3-reveal="" style={stagger(index)} className="v3-mkt-outcomes__item">
            <span aria-hidden="true" className="v3-num v3-mkt-outcomes__num">
              {numeral(index)}
            </span>
            <p className="v3-mkt-outcomes__title">{item.title}</p>
            <p className="v3-mkt-outcomes__text">{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** «Cómo funciona»: the three steps, each with who does it. */
type V3FlowProps = {
  id?: string;
  title: string;
  lead: string;
  steps: V3ProductPageContent["flow"];
  /** Prefix of each step's anchor: `<prefix>-<n>`. */
  stepPrefix?: string;
  /** Content between the header and the steps (an index of the steps). */
  before?: ReactNode;
  after?: ReactNode;
};

export function V3Flow({ id = "como-funciona", title, lead, steps, stepPrefix = `${id}-paso`, before, after }: V3FlowProps) {
  return (
    <V3Section id={id} title={title} lead={lead} className="v3-mkt-flow">
      {before}
      <ol className="v3-mkt-flow__list" data-count={steps.length}>
        {steps.map((step, index) => (
          <li key={step.title} id={`${stepPrefix}-${index + 1}`} data-v3-reveal="" style={stagger(index)} className="v3-mkt-flow__step" data-actor={step.actor}>
            <div className="v3-mkt-flow__top">
              <span aria-hidden="true" className="v3-num v3-mkt-flow__num">
                {step.number ?? numeral(index)}
              </span>
              {step.actor ? <span className="v3-mkt-flow__actor">{V3_ACTORS[step.actor]}</span> : null}
            </div>
            <h3 className="v3-h3 v3-mkt-flow__title">{step.title}</h3>
            <p className="v3-mkt-flow__text">{step.description}</p>
          </li>
        ))}
      </ol>
      {after}
    </V3Section>
  );
}

/** «En la práctica»: what changes, what it needs and where it ends. */
export function V3Practice({ promise, needs, limit, objective }: { promise: string; needs: readonly string[]; limit: string; objective?: V3Objective }) {
  return (
    <V3Section id="en-la-practica" labelledBy="en-la-practica-title" className="v3-mkt-practice">
      <div className="v3-mkt-practice__grid">
        <div data-v3-reveal="" className="v3-mkt-practice__statement">
          <p className="v3-eyebrow">En la práctica</p>
          <V3Heading id="en-la-practica-title" className="v3-mkt-practice__title">
            {promise}
          </V3Heading>
          <V3CtaBlock location="product_practice" objective={objective} className="v3-mkt-practice__cta" />
        </div>
        <div className="v3-mkt-practice__facts">
          <div data-v3-reveal="" style={stagger(1)} className="v3-mkt-card">
            <h3 className="v3-mkt-card__title">Lo que necesitas</h3>
            <ul className="v3-mkt-card__list">
              {needs.map((need) => (
                <li key={need}>{need}</li>
              ))}
            </ul>
          </div>
          <div data-v3-reveal="" style={stagger(2)} className="v3-mkt-card v3-mkt-card--limit">
            <h3 className="v3-mkt-card__title">Hasta dónde llega</h3>
            <p className="v3-mkt-card__text">{limit}</p>
          </div>
        </div>
      </div>
    </V3Section>
  );
}

/** «Para llevarlo a la práctica»: guides, tools and integrations of the product, a real link each. */
export function V3Resources({ path }: { path: string }) {
  const resources = productResources[path];
  if (!resources?.length) return null;
  return (
    <V3Section
      id="recursos"
      title="Para llevarlo a la práctica."
      lead="Guías, herramientas y conexiones para revisar cómo funcionaría en tu operación."
      className="v3-mkt-resources"
    >
      <ul className="v3-mkt-resources__list">
        {resources.map((resource, index) => (
          <li key={resource.href} data-v3-reveal="" style={stagger(index)}>
            <Link to={resource.href} className="v3-mkt-resources__item">
              <span className="v3-mkt-resources__kind">{resource.kind}</span>
              <span className="v3-mkt-resources__body">
                <span className="v3-mkt-resources__title">{resource.title}</span>
                <span className="v3-mkt-resources__text">{resource.description}</span>
              </span>
              <ArrowUpRight aria-hidden="true" className="v3-mkt-resources__icon" />
            </Link>
          </li>
        ))}
      </ul>
    </V3Section>
  );
}

/** «Sigue con»: the other products, a real link each. */
export function V3Related({ current, title = "Ruka hace más que esto." }: { current?: string; title?: string }) {
  const links = productLinks.filter((link) => link.href !== current);
  return (
    <V3Section id="productos" title={title} lead="Cada tarea tiene su agente. Empiezas por una y sumas las demás cuando quieras." className="v3-mkt-related">
      <ul className="v3-mkt-related__grid">
        {links.map((link, index) => (
          <li key={link.href} data-v3-reveal="" style={stagger(index)}>
            <Link to={link.href} className="v3-mkt-related__card">
              <span className="v3-mkt-related__name">
                {link.label}
                <ArrowUpRight aria-hidden="true" />
              </span>
              <span className="v3-mkt-related__text">{V3_PRODUCT_SUMMARIES[link.href]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </V3Section>
  );
}

/** Questions as native `<details>`: they open without JavaScript and carry the same text as the FAQPage. */
export function V3PageFaq({ faqs, title = "Preguntas frecuentes.", lead }: { faqs: readonly V3ProductFaq[]; title?: string; lead?: ReactNode }) {
  const opened = (question: string) => (event: SyntheticEvent<HTMLDetailsElement>) => {
    if (event.currentTarget.open) trackV3("v3_faq_open", { question });
  };
  return (
    <V3Section id="preguntas" labelledBy="preguntas-title" className="v3-faq">
      <div className="v3-faq__layout">
        <header className="v3-faq__head">
          <div data-v3-reveal="">
            <V3Heading id="preguntas-title" className="v3-faq__title">
              {title}
            </V3Heading>
          </div>
          <p data-v3-reveal="" className="v3-faq__help">
            {lead ?? (
              <>
                ¿Otra duda?{" "}
                <Link to="/ayuda" className="v3-link">
                  Revisa el centro de ayuda
                </Link>
              </>
            )}
          </p>
        </header>
        <div data-v3-reveal="" className="v3-faq__list">
          {faqs.map((item, index) => (
            <details key={item.question} open={index === 0} className="v3-faq__item" onToggle={opened(item.question)}>
              <summary className="v3-faq__q">{item.question}</summary>
              <div className="v3-faq__a">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </V3Section>
  );
}

/** A light band for real captures and guides: the one paper surface of the page. */
export function V3PaperBand({ id, children, label }: { id: string; children: ReactNode; label?: string }) {
  return (
    <section id={id} data-v3-section={id} aria-label={label} className="v3-section v3-section--paper v3-mkt-paper">
      {children}
    </section>
  );
}

type V3ProductPageProps = {
  content: V3ProductPageContent;
  /** Real captures or a guided tour, on the paper band after «Cómo funciona». */
  demo?: ReactNode;
};

/**
 * A product page in the landing's language: the product under its light, three results, how it works with who
 * does each step, what it needs and where it ends, the other products, questions and the close. Every action
 * opens the self-onboarding on the product's task.
 */
export function V3ProductPage({ content, demo }: V3ProductPageProps) {
  const canonical = `https://www.ruka.ai${content.path}`;
  return (
    <V3PageShell
      pageLinks={V3_PRODUCT_ANCHORS}
      objective={content.objective}
      seo={
        <MarketingSeo
          path={content.path}
          title={content.title}
          description={content.description}
          name={content.name}
          image={content.image}
          imageAlt={content.imageAlt}
          faqs={content.faqs}
          primaryEntity={{
            "@type": "Service",
            "@id": `${canonical}#service`,
            name: content.name,
            url: canonical,
            description: content.description,
            serviceType: content.name,
            category: content.category ?? "Agentes de IA para compras, costos y pagos",
            provider: { "@id": organizationId },
            areaServed: { "@type": "Country", name: "Chile", identifier: "CL" },
            audience: { "@type": "BusinessAudience", name: "Empresas en Chile que compran a proveedores" },
          }}
        />
      }
    >
      <V3PageHero
        name={content.name}
        h1={content.h1}
        h1Accent={content.h1Accent}
        lead={content.lead}
        objective={content.objective}
        scene={content.scene}
        more={{ href: "#como-funciona", label: "Ver cómo funciona" }}
      />
      <V3Outcomes items={content.outcomes} label={`Resultados de ${content.name}`} />
      <V3Flow title={content.flowTitle} lead={content.flowLead} steps={content.flow} />
      {demo}
      <V3Practice promise={content.promise} needs={content.needs} limit={content.limit} objective={content.objective} />
      <V3Resources path={content.path} />
      <V3Related current={content.path} />
      <V3PageFaq faqs={content.faqs} />
      <V3Close />
    </V3PageShell>
  );
}

/** A link with an arrow, for the end of a block. */
export function V3MoreLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="v3-link v3-mkt-more">
      {children}
      <ArrowRight aria-hidden="true" />
    </Link>
  );
}
