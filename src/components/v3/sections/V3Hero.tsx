import { useRef } from "react";
import { V3HeroSheet } from "@/components/v3/hero/HeroSheet";
import { useHeroScene } from "@/components/v3/hero/useHeroScene";
import { V3Cta, V3Offer } from "@/components/v3/ui/V3Button";
import { V3IndustrySwitch } from "@/components/v3/ui/V3IndustrySwitch";
import { v3Hero, v3HeroStages } from "@/content/v3/hero";
import "@/styles/v3/hero.css";

/**
 * Without the scroll scene (no JS, or reduced motion) the six agents read as a quiet list at the foot of the
 * frame. One source for both cases: a <noscript> style, and the same rules under the reduced-motion query.
 */
const STATIC_LIST = `
.v3h-root .v3h-pin{height:auto;min-height:100svh;padding-bottom:1px}
.v3h-root .v3h-agents{position:absolute;z-index:4;top:auto;bottom:28px;left:var(--pad-x);right:var(--pad-x);width:auto;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:20px}
.v3h-root .v3h-agent{position:static;opacity:1;visibility:visible;transform:none;gap:4px}
.v3h-root .v3h-agent-name{font-size:12.5px;color:#8f97ae}
.v3h-root .v3h-agent-line{font-size:16px;line-height:1.25;letter-spacing:-0.01em}
@media (max-width:860px){
.v3h-root .v3h-pin{height:calc(100svh + 250px);overflow:hidden}
.v3h-root .v3h-pin::after{height:400px;background:linear-gradient(to bottom,transparent,rgba(7,10,19,.94) 36%,#070a13 60%)}
.v3h-root .v3h-agents{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 16px;bottom:32px}
}`;
const STATIC_LIST_REDUCED = `@media (prefers-reduced-motion: reduce){${STATIC_LIST}}`;

/**
 * The hero «La factura bajo la luz»: one sentence, one action, and a real Ruka invoice suspended under a beam.
 * Scrolling keeps the scene fixed while the camera orbits the sheet and each agent leaves its work on it;
 * that scene is the bridge into the page. Server-rendered as the resting frame: the H1, the lead and the
 * action never wait for JS, and without JS (or with reduced motion) the scene stays as that single frame with
 * the six agents listed under it. The WebGL light is a canvas created after mount; the server ships the CSS beam.
 */
export function V3Hero() {
  const root = useRef<HTMLElement>(null);
  useHeroScene(root);

  return (
    <section id="hero" ref={root} data-v3-section="hero" data-step="0" aria-labelledby="v3-hero-title" className="v3h-root">
      <style>{STATIC_LIST_REDUCED}</style>
      <noscript>
        <style>{STATIC_LIST}</style>
      </noscript>
      <div className="v3h-pin">
        <div className="v3h-bg" aria-hidden="true">
          <div className="v3h-beam" />
          <div className="v3h-grain" />
        </div>

        <div className="v3h-copy">
          <h1 id="v3-hero-title" className="v3h-h1">
            {v3Hero.titleLead}
            <span>{v3Hero.titleAccent}</span>
          </h1>
          <p className="v3h-sub">{v3Hero.lead}</p>
          <div className="v3h-action">
            <V3Cta location="hero" size="lg" />
            <V3Offer className="v3h-offer" />
          </div>
          <p className="v3h-proof">{v3Hero.proof}</p>
          <V3IndustrySwitch className="v3h-industry" />
        </div>

        <ol className="v3h-agents">
          {v3HeroStages.map((stage, i) => (
            <li key={stage.agent} className="v3h-agent" data-n={i + 1}>
              <p className="v3h-agent-name">
                <i aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} / {String(v3HeroStages.length).padStart(2, "0")}
                </i>
                {stage.agent}
              </p>
              <p className="v3h-agent-line">{stage.label}</p>
            </li>
          ))}
        </ol>
        <div className="v3h-ticks" aria-hidden="true">
          {v3HeroStages.map((stage, i) => (
            <span key={stage.agent} data-n={i + 1} />
          ))}
        </div>

        <V3HeroSheet />
      </div>
    </section>
  );
}
