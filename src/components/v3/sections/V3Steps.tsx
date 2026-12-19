import { ArrowRight, BadgeCheck, Check, Globe, Lock } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Link } from "react-router-dom";
import { V3_OBJECTIVE_ICONS } from "@/components/v3/ui/V3AgentMark";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { V3_DECORATIVE } from "@/components/v3/ui/V3Window";
import { clp, plural } from "@/components/v3/ui/v3Format";
import {
  V3_CHOOSE_SCREEN,
  V3_EXAMPLE,
  V3_EXAMPLE_LABELS,
  V3_OBJECTIVES,
  V3_OBJECTIVE_GROUPS,
  V3_PLAN_COPY,
  V3_SCENE_COPY,
  exampleGross,
  isHeld,
  planForVolume,
  stepCount,
  type V3PhaseKey,
} from "@/content/v3/portal";
import { v3StepScreens, v3Steps } from "@/content/v3/steps";
import { trackV3 } from "@/utils/v3Onboarding";
import "@/styles/v3/steps.css";

/** Where the head of the light sits in the viewport (0 top, 1 bottom) while the visitor scrolls. */
const HEAD_AT = 0.62;

/** Step 1 · so/_portal.html.erb: the question and the first group of tasks. */
function ChooseSheet() {
  const group = V3_OBJECTIVE_GROUPS[0];
  return (
    <>
      <p className="v3-so-step">{stepCount(1)}</p>
      <p className="v3-so-title v3-steps-sheet__title">{V3_CHOOSE_SCREEN.title}</p>
      <p className="v3-so-group-title">{group.title}</p>
      <ul className="v3-so-pains">
        {group.keys.map((key) => {
          const objective = V3_OBJECTIVES[key];
          const Icon = V3_OBJECTIVE_ICONS[key];
          return (
            <li key={key} className="v3-so-pain">
              <span className="v3-so-pain__icon">
                <Icon strokeWidth={1.5} />
              </span>
              <span className="v3-so-pain__copy">
                <strong>{objective.label}</strong>
                <span>{objective.hint}</span>
              </span>
              <span className="v3-so-pain__go">
                <ArrowRight />
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Step 2 · so/scenes/_payments.html.erb: the example of the payments task, as a still. */
function TrySheet() {
  const scene = V3_SCENE_COPY.payments;
  const payable = V3_EXAMPLE.invoices.filter((invoice) => !isHeld(invoice));
  const total = payable.reduce((sum, invoice) => sum + exampleGross(invoice), 0);
  const vendors = new Set(payable.map((invoice) => invoice.vendor)).size;
  return (
    <>
      <p className="v3-steps-sheet__bar">
        <span className="v3-so-step">{stepCount(2)}</span>
        <span className="v3-so-step">{V3_EXAMPLE_LABELS.data}</span>
      </p>
      <ul className="v3-so-rows">
        {V3_EXAMPLE.invoices.map((invoice) => {
          const held = isHeld(invoice);
          return (
            <li key={invoice.folio} className={held ? "v3-so-row v3-so-row--check is-held" : "v3-so-row v3-so-row--check"}>
              <span className={held ? "v3-so-check v3-so-check--held" : "v3-so-check is-checked"}>{held ? <Lock strokeWidth={2.2} /> : <Check strokeWidth={2.4} />}</span>
              <span className="v3-so-row__main">
                <strong>{scene.invoice(invoice.folio)}</strong>
                <small>{held ? `${invoice.vendor} · ${scene.held}` : invoice.vendor}</small>
              </span>
              <span className="v3-so-amount">{clp(exampleGross(invoice))}</span>
            </li>
          );
        })}
      </ul>
      <div className="v3-so-figure v3-steps-sheet__figure">
        <span className="v3-so-figure__label">{scene.figure}</span>
        <strong>{clp(total)}</strong>
        <small>
          {plural(vendors, "proveedor", "proveedores")} · {plural(payable.length, "factura")}
        </small>
      </div>
    </>
  );
}

/** Step 3 · so/stages/_access.html.erb. The mailbox is drawn, never a field. */
function AccountSheet() {
  const screen = v3StepScreens.account;
  return (
    <>
      <p className="v3-so-step">{stepCount(3)}</p>
      <p className="v3-so-title v3-steps-sheet__title">{screen.title}</p>
      <div className="v3-app-field">
        <span className="v3-app-field__label">{screen.label}</span>
        <span className="v3-app-field__box is-placeholder">{screen.placeholder}</span>
      </div>
      <p className="v3-so-caption">{screen.hint}</p>
      <p className="v3-steps-sheet__actions">
        <span className="v3-so-cta">
          {screen.action}
          <ArrowRight />
        </span>
        <span className="v3-so-caption">{screen.caption}</span>
      </p>
    </>
  );
}

/** Step 4 · so/stages/_platform.html.erb. */
function PlatformSheet() {
  const screen = v3StepScreens.platform;
  const { seed } = useV3Industry();
  return (
    <>
      <p className="v3-so-step">{stepCount(4)}</p>
      <p className="v3-so-title v3-steps-sheet__title">{screen.title}</p>
      <div className="v3-app-field">
        <span className="v3-app-field__label">{screen.label}</span>
        <span className="v3-app-field__box">{seed.business}</span>
      </div>
      <p className="v3-steps-sheet__address">
        <Globe strokeWidth={1.75} />
        <span>
          {screen.addressLead}{" "}
          <strong>
            {seed.slug}
            {screen.domain}
          </strong>
        </span>
      </p>
      <p className="v3-steps-sheet__actions">
        <span className="v3-so-cta">
          {screen.action}
          <ArrowRight />
        </span>
      </p>
    </>
  );
}

/** Step 5 · so/stages/_connection.html.erb, state «verified»: the result, never the form that asks for the key. */
function ConnectionSheet() {
  const screen = v3StepScreens.data;
  const { seed } = useV3Industry();
  const plan = planForVolume(screen.documents);
  return (
    <>
      <p className="v3-so-step">{stepCount(5)}</p>
      <p className="v3-steps-sheet__verified">
        <span className="v3-steps-sheet__badge">
          <BadgeCheck strokeWidth={1.75} />
        </span>
        <strong>{screen.verified(seed.company)}</strong>
      </p>
      <div className="v3-steps-sheet__plan">
        <span className="v3-so-step">{V3_PLAN_COPY.recoTitle}</span>
        <strong>{V3_PLAN_COPY.recoPlan(plan.name)}</strong>
        <span>{V3_PLAN_COPY.recoVolume(screen.documents)}</span>
      </div>
      <p className="v3-steps-sheet__actions">
        <span className="v3-so-cta">
          {screen.action}
          <ArrowRight />
        </span>
      </p>
      <p className="v3-so-caption">{screen.consequence}</p>
    </>
  );
}

const SHEETS: Record<V3PhaseKey, () => ReactNode> = {
  choose: ChooseSheet,
  task: TrySheet,
  account: AccountSheet,
  platform: PlatformSheet,
  data: ConnectionSheet,
};

/**
 * Lights the path while it crosses the viewport: `--v3-steps-y` is the reach of the light along the list, in
 * pixels, and each step is lit once the head passes it. Without JavaScript, without IntersectionObserver or with
 * reduced motion nothing is armed and the whole path reads lit.
 */
function usePathLight(ref: RefObject<HTMLDivElement>) {
  useEffect(() => {
    const path = ref.current;
    if (!path || typeof window.IntersectionObserver !== "function") return;
    if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const steps = Array.from(path.querySelectorAll<HTMLElement>("[data-v3-step]"));
    const seen = new Set<string>();
    let frame = 0;
    let reach = -1;

    const paint = () => {
      frame = 0;
      const box = path.getBoundingClientRect();
      const head = Math.round(Math.min(box.height, Math.max(0, window.innerHeight * HEAD_AT - box.top)));
      if (head <= reach) return; // the light only advances: scrolling back never switches a step off
      reach = head;
      path.style.setProperty("--v3-steps-y", `${head}px`);
      if (head >= box.height - 1) path.setAttribute("data-arrived", "");
      for (const step of steps) {
        if (step.hasAttribute("data-lit") || step.offsetTop + 28 > head) continue;
        step.setAttribute("data-lit", "");
        const key = step.getAttribute("data-v3-step") ?? "";
        if (!seen.has(key)) {
          seen.add(key);
          trackV3("v3_step_view", { step: key });
        }
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    path.setAttribute("data-live", "");
    paint();
    // Listen only while the path is near the viewport.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          window.addEventListener("scroll", schedule, { passive: true });
          window.addEventListener("resize", schedule, { passive: true });
          schedule();
        } else {
          window.removeEventListener("scroll", schedule);
          window.removeEventListener("resize", schedule);
        }
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    observer.observe(path);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      path.removeAttribute("data-live");
      path.removeAttribute("data-arrived");
      path.style.removeProperty("--v3-steps-y");
      steps.forEach((step) => step.removeAttribute("data-lit"));
    };
  }, [ref]);
}

/**
 * The five screens of the portal as one path of light. Every word of the steps is in the list; the sheets beside
 * them are stills of the real screens and are hidden from assistive technology and from snippets.
 */
export function V3Steps() {
  const pathRef = useRef<HTMLDivElement>(null);
  usePathLight(pathRef);
  const { hero, scenes } = useV3Industry();
  const arrivals = [
    { folio: hero.invoice.folio, vendor: hero.invoice.issuer, total: hero.invoice.total },
    { folio: scenes.purchases[1].folio, vendor: scenes.purchases[1].vendor, total: scenes.purchases[1].total },
    { folio: scenes.purchases[2].folio, vendor: scenes.purchases[2].vendor, total: scenes.purchases[2].total },
  ];

  return (
    <V3Section id={v3Steps.id} labelledBy="como-empiezas-title" className="v3-steps">
      <header className="v3-steps__head">
        <div data-v3-reveal="">
          <V3Heading id="como-empiezas-title" className="v3-steps__title">
            {v3Steps.title}
          </V3Heading>
        </div>
        <p data-v3-reveal="" className="v3-lead v3-steps__lead">
          {v3Steps.lead}
        </p>
      </header>

      <div ref={pathRef} className="v3-steps__path">
        <span aria-hidden="true" className="v3-steps__light" />
        <span aria-hidden="true" className="v3-steps__spark" />
        <ol className="v3-steps__list">
        {v3Steps.steps.map((step, index) => {
          const Sheet = SHEETS[step.key];
          return (
            <li key={step.key} data-v3-step={step.key} className="v3-steps__step">
              <span aria-hidden="true" className="v3-steps__node" />
              <div className="v3-steps__text">
                <span aria-hidden="true" className="v3-steps__num">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong className="v3-steps__name">{step.label}</strong>
                <p className="v3-steps__desc">{step.text}</p>
                {step.key === "data" ? (
                  <p className="v3-steps__more">
                    <Link to={v3Steps.link.to} className="v3-link">
                      {v3Steps.link.label}
                    </Link>
                  </p>
                ) : null}
              </div>
              <div {...V3_DECORATIVE} data-nosnippet="" className="v3-steps__visual">
                <span className="v3-steps__halo" />
                <div className="v3-window v3-steps-sheet">
                  <Sheet />
                </div>
              </div>
            </li>
          );
        })}
        </ol>
      </div>

      <div className="v3-steps__arrival">
        <span aria-hidden="true" className="v3-steps__node v3-steps__node--end" />
        <div className="v3-steps__text">
          <p className="v3-steps__arrival-title">{v3Steps.arrival.title}</p>
          <p className="v3-steps__desc">{v3Steps.arrival.text}</p>
        </div>
        <div {...V3_DECORATIVE} data-nosnippet="" className="v3-steps__visual">
          <span className="v3-steps__halo" />
          <ul className="v3-window v3-steps-slips">
            {arrivals.map((invoice, index) => (
              <li key={invoice.folio} className="v3-steps-slip" style={{ "--v3-i": index } as CSSProperties}>
                <span className="v3-steps-slip__sii">
                  <span>Factura electrónica</span>
                  <b>Nº {invoice.folio}</b>
                </span>
                <span className="v3-steps-slip__vendor">{invoice.vendor}</span>
                <span className="v3-steps-slip__total">{invoice.total}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </V3Section>
  );
}
