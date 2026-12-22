import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Braces, Check, Database, FileSpreadsheet, Landmark } from "lucide-react";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";
import { V3Card } from "@/components/v3/ds/V3Surface";

export type Outcome = {
  label: string;
  detail?: string;
};

export type WorkItem = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export type Integration = {
  name: string;
  logo?: string;
  icon?: "erp" | "bank" | "excel" | "system";
};

type HeroProps = {
  /** Usually a V3Trail. */
  trail?: ReactNode;
  eyebrow: string;
  title: ReactNode;
  description: string;
  outcomes: Outcome[];
  onCtaClick: () => void;
};

/** From 1024px the form sits beside this head with the solid action, so this one steps back to a ghost. */
const GHOST_FROM_LG =
  "lg:!border lg:!border-solid lg:!border-v3-line-strong lg:!bg-transparent lg:!shadow-none lg:hover:!border-v3-accent lg:hover:!bg-v3-wash";

export function AcquisitionHero({ trail, eyebrow, title, description, outcomes, onCtaClick }: HeroProps) {
  return (
    <div>
      <V3PageHead
        className="!mb-10 lg:!mb-12"
        trail={trail}
        eyebrow={eyebrow}
        title={title}
        lead={description}
        actions={
          <>
            <button type="button" onClick={onCtaClick} className={`v3-btn w-full sm:w-auto ${GHOST_FROM_LG}`}>
              Agendar 30 min
              <ArrowRight aria-hidden="true" className="v3-btn__icon" strokeWidth={2.25} />
            </button>
            <span className="v3-small text-v3-muted">Cuéntanos tu proceso · Sin compromiso</span>
          </>
        }
      />

      <V3Card flush>
        <p className="border-b border-v3-line px-5 py-3.5 text-[13px] font-semibold text-v3-muted sm:px-6">Trabajo terminado</p>
        <ul className="divide-y divide-v3-line">
          {outcomes.map((outcome) => (
            <li key={outcome.label} className="flex items-center gap-3.5 px-5 py-4 sm:px-6">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-v3-ok-wash text-v3-ok" aria-hidden="true">
                <Check className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-v3-fg">{outcome.label}</p>
                {outcome.detail && <p className="mt-0.5 text-sm text-v3-soft">{outcome.detail}</p>}
              </div>
            </li>
          ))}
        </ul>
      </V3Card>
    </div>
  );
}

type WorkSectionProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  items: WorkItem[];
};

export function AcquisitionWorkSection({
  eyebrow = "Trabajo operativo",
  title,
  description,
  items,
}: WorkSectionProps) {
  return (
    <section aria-labelledby="acquisition-work-title">
      <header className="mb-8">
        <p className="v3-page-head__eyebrow">{eyebrow}</p>
        <h2 id="acquisition-work-title" className="v3-h2">
          {title}
        </h2>
        {description && <p className="v3-body mt-4">{description}</p>}
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <V3Card
              as="article"
              key={item.title}
              className={items.length % 2 === 1 && index === items.length - 1 ? "sm:col-span-2" : undefined}
            >
              <Icon className="h-6 w-6 text-v3-accent" strokeWidth={1.8} aria-hidden="true" />
              <h3 className="v3-h3 mt-6">{item.title}</h3>
              <p className="mt-2 text-v3-soft">{item.description}</p>
            </V3Card>
          );
        })}
      </div>
    </section>
  );
}

type ProcessSectionProps = {
  title: string;
  steps: Array<{ title: string; description: string }>;
};

export function AcquisitionProcessSection({ title, steps }: ProcessSectionProps) {
  return (
    <section aria-labelledby="acquisition-process-title">
      <p className="v3-page-head__eyebrow">La conversación</p>
      <h2 id="acquisition-process-title" className="v3-h2">
        {title}
      </h2>
      <ol className="mt-8 divide-y divide-v3-line border-y border-v3-line">
        {steps.map((step, index) => (
          <li key={step.title} className="grid grid-cols-[2.25rem_1fr] items-start gap-x-4 py-6">
            <span
              className="v3-num flex h-9 w-9 items-center justify-center rounded-full border border-v3-line-strong bg-v3-wash text-sm font-semibold text-v3-accent"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <div className="pt-0.5">
              <h3 className="v3-h3">{step.title}</h3>
              <p className="mt-2 text-v3-soft">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function GenericIntegrationIcon({ type }: { type: NonNullable<Integration["icon"]> }) {
  const icons = {
    erp: Database,
    bank: Landmark,
    excel: FileSpreadsheet,
    system: Braces,
  };
  const Icon = icons[type];
  return <Icon className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />;
}

export function AcquisitionIntegrations({ integrations }: { integrations: Integration[] }) {
  return (
    <section aria-labelledby="acquisition-integrations-title">
      <p className="v3-page-head__eyebrow">Sin cambiar tus sistemas</p>
      <h2 id="acquisition-integrations-title" className="v3-h2">
        Trabaja sobre los sistemas que ya usa tu operación.
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {integrations.map((integration) =>
          integration.logo ? (
            <div key={integration.name} className="v3-tile min-h-20">
              <img src={integration.logo} alt={integration.name} className="max-h-9 max-w-[100px] object-contain" loading="lazy" />
            </div>
          ) : (
            <div
              key={integration.name}
              className="flex min-h-20 items-center justify-center gap-2 rounded-v3-sm border border-v3-line px-3 text-sm font-semibold text-v3-soft"
            >
              <span className="text-v3-accent">
                <GenericIntegrationIcon type={integration.icon ?? "system"} />
              </span>
              {integration.name}
            </div>
          ),
        )}
      </div>
    </section>
  );
}

export function AcquisitionSystemNote({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-v3-lg bg-v3-wash px-6 py-7 sm:px-8 sm:py-9">
      <p className="v3-h3 max-w-xl">{title}</p>
      <p className="v3-body mt-3 max-w-xl">{description}</p>
    </section>
  );
}

export function AcquisitionRelatedLinks({
  links,
}: {
  links: Array<{ label: string; to: string }>;
}) {
  return (
    <nav aria-label="Soluciones relacionadas" className="border-t border-v3-line pt-8">
      <p className="font-semibold text-v3-fg">Soluciones relacionadas</p>
      <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1">
        {links.map((link) => (
          <V3TextLink key={link.to} to={link.to}>
            {link.label}
          </V3TextLink>
        ))}
      </div>
    </nav>
  );
}
