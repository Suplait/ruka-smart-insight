import { Ban, Download, Lock, Settings, ShieldCheck, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { V3_DECORATIVE } from "@/components/v3/ui/V3Window";
import type { V3TrustIcon } from "@/content/v3/portal";
import { v3Security } from "@/content/v3/security";
import "@/styles/v3/security.css";

const TRUST_ICONS: Record<V3TrustIcon, LucideIcon> = { download: Download, ban: Ban, lock: Lock, settings: Settings };

/**
 * A quiet room with one object: the address bar of the portal, lit from above. The rule of the domain is said
 * in the lead; the bar only shows it. Nothing here is a field, and nothing asks for the key.
 */
export function V3Security() {
  const { address, hostLine, lead } = v3Security;
  return (
    <V3Section id={v3Security.id} labelledBy="seguridad-title" className="v3-sec">
      <div className="v3-sec__room">
        <div {...V3_DECORATIVE} data-nosnippet="" className="v3-sec__stage">
          <span className="v3-sec__beam" />
          <div data-v3-reveal="window" className="v3-sec__object">
            <div className="v3-sec__bar">
              <span className="v3-sec__lock">
                <Lock strokeWidth={2.2} />
              </span>
              <span className="v3-sec__url">
                <span className="v3-sec__url-dim">{address.scheme}</span>
                <span className="v3-sec__url-dim">{address.sub}</span>
                <span className="v3-sec__url-domain">{address.domain}</span>
                <span className="v3-sec__url-dim v3-sec__url-path">{address.path}</span>
              </span>
            </div>
            <p className="v3-sec__host">
              <ShieldCheck strokeWidth={2} />
              <span>
                {hostLine.before}
                <strong>{hostLine.host}</strong>
                <span className="v3-sec__host-rest">{hostLine.after}</span>
              </span>
            </p>
            <span className="v3-sec__floor" />
          </div>
        </div>

        <header className="v3-sec__head">
          <div data-v3-reveal="">
            <V3Heading id="seguridad-title" className="v3-sec__title">
              {v3Security.title}
            </V3Heading>
          </div>
          <p data-v3-reveal="" className="v3-lead v3-sec__lead">
            {lead.before}
            <strong className="v3-sec__domain">{lead.domain}</strong>
            {lead.after}
          </p>
        </header>
      </div>

      <div className="v3-sec__ledger">
        <div data-v3-reveal="" className="v3-sec__col">
          <p className="v3-sec__label">{v3Security.factsTitle}</p>
          <ul className="v3-sec__facts">
            {v3Security.facts.map((fact) => {
              const Icon = TRUST_ICONS[fact.icon];
              return (
                <li key={fact.icon}>
                  <Icon aria-hidden="true" strokeWidth={1.75} />
                  <span>{fact.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div data-v3-reveal="" className="v3-sec__col">
          <p className="v3-sec__label">{v3Security.alternativesTitle}</p>
          <ul className="v3-sec__alts">
            {v3Security.alternatives.map((item) => (
              <li key={item.key}>
                <strong>{item.label}</strong>
                <span>{item.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-v3-reveal="" className="v3-sec__foot">
        <p className="v3-sec__advice">
          {v3Security.advice} {v3Security.when}
        </p>
        <Link to={v3Security.link.to} className="v3-link v3-sec__link">
          {v3Security.link.label}
        </Link>
      </div>
    </V3Section>
  );
}
