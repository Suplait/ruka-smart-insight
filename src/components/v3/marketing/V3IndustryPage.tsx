import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { AcquisitionSeo } from "@/components/acquisition/AcquisitionSeo";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { V3MoreLink, V3PageFaq, V3PageHero } from "@/components/v3/marketing/V3ProductPage";
import { V3Clients } from "@/components/v3/sections/V3Clients";
import { V3Close } from "@/components/v3/sections/V3Close";
import { V3Section } from "@/components/v3/ui/V3Section";
import type { V3IndustryExample, V3IndustryPageContent } from "@/content/v3/industryPages";
import { V3_OBJECTIVES } from "@/content/v3/portal";
import { V3_TASK_LINKS } from "@/content/v3/tasks";
import { trackV3Exit, usePortalHref, type V3Objective } from "@/utils/v3Onboarding";

const stagger = (index: number) => ({ "--v3-i": index }) as CSSProperties;

const ANCHORS = [
  { id: "tareas", label: "Qué resuelve" },
  { id: "un-proceso", label: "Un proceso, paso a paso" },
  { id: "clientes", label: "Clientes" },
  { id: "preguntas", label: "Preguntas" },
] as const;

/** One task of the business: its agent, what it does, the way in and the page that goes deeper. */
function TaskCard({ objective, index }: { objective: V3Objective; index: number }) {
  const task = V3_OBJECTIVES[objective];
  const link = V3_TASK_LINKS[objective];
  const href = usePortalHref({ objective });
  return (
    <li data-v3-reveal="" style={stagger(index)}>
      <article className="v3-mkt-task">
        <p className="v3-mkt-task__agent">{task.agent}</p>
        <h3 className="v3-mkt-task__title">{task.label}</h3>
        <p className="v3-mkt-task__text">{task.promise}</p>
        <p className="v3-mkt-task__links">
          <a
            href={href}
            data-v3-cta=""
            className="v3-mkt-task__start"
            onClick={(click) => trackV3Exit(click, "v3_cta_click", { cta_location: "industry_tasks", cta_target: "selfonboarding", objective })}
          >
            Empezar por esta tarea
            <ArrowRight aria-hidden="true" strokeWidth={2.25} />
          </a>
          <Link to={link.href} className="v3-link v3-mkt-task__more">
            {link.label}
          </Link>
        </p>
      </article>
    </li>
  );
}

/** The worked example, drawn on a sheet of the product. */
function Example({ example, note }: { example: V3IndustryExample; note: string }) {
  return (
    <figure data-v3-reveal="" className="v3-mkt-example">
      <p className="v3-mkt-example__label">Ejemplo ilustrativo</p>
      {example.kind === "units" ? (
        <ul className="v3-mkt-example__rows">
          {example.rows.map((row) => (
            <li key={row.label} className="v3-mkt-example__row">
              <span className="v3-mkt-example__line">
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </span>
              <span aria-hidden="true" className="v3-mkt-example__bar">
                <i style={{ width: `${row.share * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : example.kind === "routes" ? (
        <ul className="v3-mkt-example__rows">
          {example.rows.map((row) => (
            <li key={row.from} className="v3-mkt-example__route">
              <span>{row.from}</span>
              <ArrowRight aria-hidden="true" />
              <strong>{row.to}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <div className="v3-mkt-example__count">
          <div>
            <p>{example.expected.label}</p>
            <strong>
              {example.expected.value}
              <small>esperadas</small>
            </strong>
          </div>
          <div>
            <p>{example.received.label}</p>
            <strong className="is-short">
              {example.received.value}
              <small>recibidas</small>
            </strong>
          </div>
        </div>
      )}
      <figcaption className="v3-mkt-example__note">{note}</figcaption>
    </figure>
  );
}

/**
 * An industry page in the landing's language: every scene draws this business, the six tasks in the order it
 * meets them, one process told step by step with a worked example, the clients, its questions and the close.
 */
export function V3IndustryPage({ content }: { content: V3IndustryPageContent }) {
  const { process } = content;
  return (
    <V3PageShell
      pageLinks={ANCHORS}
      industry={content.industry}
      objective={content.objective}
      seo={
        <AcquisitionSeo
          title={content.title}
          description={content.description}
          canonicalUrl={`https://www.ruka.ai${content.path}`}
          pageName={content.name}
          features={content.features}
          faqs={content.faqs}
        />
      }
    >
      <V3PageHero
        name={content.name}
        h1={content.h1}
        h1Accent={content.h1Accent}
        lead={content.lead}
        objective={content.objective}
        scene={{ task: content.objective }}
        more={{ href: "#tareas", label: "Ver qué resuelve" }}
      />

      <V3Section id="tareas" title={content.tasksTitle} lead={content.tasksLead} className="v3-mkt-tasks">
        <ul className="v3-mkt-tasks__grid">
          {content.tasks.map((objective, index) => (
            <TaskCard key={objective} objective={objective} index={index} />
          ))}
        </ul>
      </V3Section>

      <V3Section id="un-proceso" title={process.title} lead={process.lead} eyebrow={{ label: "Un proceso de tu operación" }} className="v3-mkt-process">
        <div className="v3-mkt-case">
          <div>
            <ol className="v3-mkt-case__steps">
              {process.steps.map((step, index) => (
                <li key={step.title} data-v3-reveal="" style={stagger(index)} className="v3-mkt-case__step">
                  <span aria-hidden="true" className="v3-mkt-case__dot">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="v3-mkt-case__name">{step.title}</h3>
                    <p className="v3-mkt-case__text">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="v3-mkt-case__limit">{process.limit}</p>
            <V3MoreLink to={process.link.to}>{process.link.label}</V3MoreLink>
            {process.caseLink ? <V3MoreLink to={process.caseLink.to}>{process.caseLink.label}</V3MoreLink> : null}
          </div>
          <Example example={process.example} note={process.exampleNote} />
        </div>
      </V3Section>

      <V3Clients />
      <V3PageFaq faqs={content.faqs} />
      <V3Close />
    </V3PageShell>
  );
}
