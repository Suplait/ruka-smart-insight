import { ArrowRight } from "lucide-react";
import { useId, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { V3CtaBlock, V3TalkLink } from "@/components/v3/ui/V3Button";
import { V3Eyebrow, V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { clp, count } from "@/components/v3/ui/v3Format";
import { V3_OFFER, V3_PLAN_COPY, V3_PLANS, contactThreshold, planForVolume, type V3Plan } from "@/content/v3/portal";
import { v3Plans } from "@/content/v3/plans";
import { cn } from "@/lib/utils";
import { trackV3 } from "@/utils/v3Onboarding";
import "@/styles/v3/plans.css";

const stagger = (index: number) => ({ "--v3-i": index }) as CSSProperties;
const { picker, columns, custom } = v3Plans;
const THRESHOLD = contactThreshold();
const share = (value: number) => (value - picker.min) / (picker.max - picker.min);

/** «Hasta 200» carries the weight; the sentence stays whole and literal. */
function CapLine({ text }: { text: string }) {
  const cut = text.indexOf(" documentos");
  if (cut < 0) return <>{text}</>;
  return (
    <>
      <strong>{text.slice(0, cut)}</strong>
      {text.slice(cut)}
    </>
  );
}

/**
 * Prices as one sheet under the light: the plan table of the portal, set like the invoice of the hero. The rows
 * are a real <table>; the volume control only lifts the row whose range holds the number, with the portal's words.
 */
export function V3Plans() {
  const pickerId = useId();
  const [volume, setVolume] = useState<number>(picker.initial);
  const [touched, setTouched] = useState(false);
  const tracked = useRef(false);
  const match = planForVolume(volume);
  const over = volume > THRESHOLD;

  const change = (next: number) => {
    setVolume(next);
    setTouched(true);
    if (tracked.current) return;
    tracked.current = true;
    trackV3("v3_demo_interact", { demo: "plan_volume" });
  };

  const lifted = (plan: V3Plan) => (touched ? plan.code === match.code : plan.featured);

  return (
    <V3Section id={v3Plans.id} labelledBy="precios-title" className="v3-precios">
      <div className="v3-precios__layout">
        <header className="v3-precios__head">
          <div data-v3-reveal="">
            <V3Eyebrow label={v3Plans.eyebrow.label} />
          </div>
          <div data-v3-reveal="" style={stagger(1)}>
            <V3Heading id="precios-title" className="v3-precios__title">
              {v3Plans.title}
            </V3Heading>
          </div>
        </header>

        <div data-v3-reveal="" style={stagger(2)} className="v3-precios__pick">
          <div className="v3-precios__ask">
            <label htmlFor={pickerId}>{picker.label}</label>
            <span aria-hidden="true" className="v3-precios__value">
              {over ? `+${count(THRESHOLD)}` : count(volume)}
            </span>
          </div>
          <div className="v3-precios__range" style={{ "--v3-precios-p": share(volume).toFixed(4) } as CSSProperties}>
            <input
              id={pickerId}
              type="range"
              min={picker.min}
              max={picker.max}
              step={picker.step}
              value={volume}
              aria-valuetext={over ? `Más de ${count(THRESHOLD)} documentos de compra al mes` : `${count(volume)} documentos de compra al mes`}
              onChange={(event) => change(Number(event.target.value))}
            />
            <ol aria-hidden="true" data-nosnippet="" className="v3-precios__ticks">
              {V3_PLANS.filter((plan) => plan.monthlyDocumentCap !== null).map((plan) => (
                <li key={plan.code} style={{ "--v3-precios-at": share(plan.monthlyDocumentCap ?? 0).toFixed(4) } as CSSProperties}>
                  {count(plan.monthlyDocumentCap ?? 0)}
                </li>
              ))}
            </ol>
          </div>
          <p role="status" className="v3-precios__answer">
            {!touched ? (
              V3_PLAN_COPY.sheetLead
            ) : match.netPrice === null || match.monthlyDocumentCap === null ? (
              <>
                <strong>{V3_PLAN_COPY.contactName()}</strong> {V3_PLAN_COPY.contactCap}
              </>
            ) : (
              <>
                <strong>{V3_PLAN_COPY.recoPlan(match.name)}</strong> {V3_PLAN_COPY.recoVolume(volume)} {V3_PLAN_COPY.recoGross(match.netPrice, match.monthlyDocumentCap)}
              </>
            )}
          </p>
        </div>

        <div className="v3-precios__stage">
          <div aria-hidden="true" className="v3-precios__beam" />
          <div data-v3-reveal="window" className="v3-precios__lift">
            <div className="v3-precios__sheet">
              <table role="table" className="v3-precios__table">
                <caption>{V3_PLAN_COPY.sheetTitle}</caption>
                <thead role="rowgroup">
                  <tr role="row">
                    <th role="columnheader" scope="col">
                      {columns.plan}
                    </th>
                    <th role="columnheader" scope="col">
                      {columns.cap}
                    </th>
                    <th role="columnheader" scope="col">
                      {columns.price}
                    </th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {V3_PLANS.map((plan) => {
                    const isMatch = lifted(plan);
                    const flag = touched && isMatch ? (
                      <span key={plan.code} aria-hidden="true" className="v3-precios__flag">
                        <span className="v3-precios__flag-dot" />
                        {V3_PLAN_COPY.recoTitle}
                      </span>
                    ) : null;
                    if (plan.netPrice === null || plan.monthlyDocumentCap === null) {
                      return (
                        <tr key={plan.code} role="row" className={cn("v3-precios__row v3-precios__row--custom", isMatch && "is-match")}>
                          <th role="rowheader" scope="row" className="v3-precios__name">
                            {custom.name}
                          </th>
                          <td role="cell" className="v3-precios__cap">
                            <strong>{V3_PLAN_COPY.contactName()}</strong> {V3_PLAN_COPY.contactCap}
                          </td>
                          <td role="cell" className="v3-precios__one">
                            <p>{custom.one}</p>
                            <p className="v3-precios__doors">
                              <V3TalkLink location="plans" variant="plain" className="v3-precios__door">
                                {V3_PLAN_COPY.contactAction}
                                <ArrowRight aria-hidden="true" strokeWidth={2} />
                              </V3TalkLink>
                              <Link to={custom.link.to} className="v3-precios__door">
                                {custom.link.label}
                                <ArrowRight aria-hidden="true" strokeWidth={2} />
                              </Link>
                            </p>
                            {flag}
                          </td>
                        </tr>
                      );
                    }
                    return (
                      <tr key={plan.code} role="row" className={cn("v3-precios__row", isMatch && "is-match")}>
                        <th role="rowheader" scope="row" className="v3-precios__name">
                          {plan.name}
                          {plan.featured ? <span className="v3-precios__chip">{V3_PLAN_COPY.featured}</span> : null}
                        </th>
                        <td role="cell" className="v3-precios__cap">
                          <CapLine text={V3_PLAN_COPY.cap(plan.monthlyDocumentCap)} />
                        </td>
                        <td role="cell" className="v3-precios__price">
                          <span className="v3-precios__net">
                            <strong>{clp(plan.netPrice)}</strong> <span>{V3_PLAN_COPY.priceSuffix}</span>
                          </span>
                          <small>{V3_PLAN_COPY.grossLine(plan.netPrice)}</small>
                          {flag}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="v3-precios__note">
                <strong>{V3_OFFER}</strong> {V3_PLAN_COPY.sheetNote}
              </p>
            </div>
          </div>
          <div aria-hidden="true" className="v3-precios__floor" />
        </div>

        <div data-v3-reveal="" style={stagger(3)} className="v3-precios__action">
          <V3CtaBlock location="plans" objective="active" size="lg" />
        </div>
      </div>
    </V3Section>
  );
}
