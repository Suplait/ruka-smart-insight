import { Ban, Banknote, Download, Lock, Settings, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { v3Security } from "@/content/v3/security";
import "@/styles/v3/security.css";

const ROW_ICONS: Record<string, LucideIcon> = { download: Download, ban: Ban, money: Banknote, lock: Lock };

/**
 * A quiet room with one object under the light: the access card. It says, row by row, what Ruka may do with
 * the SII key and what it never does. The card is real text (a list), lit and posed like the rest of the page.
 */
export function V3Security() {
  const { access } = v3Security;
  return (
    <V3Section id={v3Security.id} labelledBy="seguridad-title" className="v3-sec">
      <div className="v3-sec__room">
        <div className="v3-sec__stage">
          <span aria-hidden="true" className="v3-sec__beam" />
          <div data-v3-reveal="window" className="v3-sec__object">
            <div className="v3-sec__card">
              <div className="v3-sec__card-head">
                <span aria-hidden="true" className="v3-sec__shield">
                  <Lock strokeWidth={2.2} />
                </span>
                <span className="v3-sec__card-titles">
                  <strong>{access.title}</strong>
                  <span>{access.subtitle}</span>
                </span>
              </div>
              <ul className="v3-sec__rows">
                {access.rows.map((row, index) => {
                  const Icon = ROW_ICONS[row.key];
                  return (
                    <li key={row.key} data-tone={row.tone} style={{ "--v3-r": index } as CSSProperties}>
                      <Icon aria-hidden="true" strokeWidth={1.9} />
                      <span>{row.text}</span>
                      <b>{row.state}</b>
                    </li>
                  );
                })}
              </ul>
              <p className="v3-sec__card-foot">
                <Settings aria-hidden="true" strokeWidth={1.9} />
                {access.foot}
              </p>
            </div>
            <span aria-hidden="true" className="v3-sec__floor" />
          </div>
        </div>

        <header className="v3-sec__head">
          <div data-v3-reveal="">
            <V3Heading id="seguridad-title" className="v3-sec__title">
              {v3Security.title}
            </V3Heading>
          </div>
          <p data-v3-reveal="" className="v3-lead v3-sec__lead">
            {v3Security.lead}
          </p>
        </header>
      </div>

      <div className="v3-sec__ledger">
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
        <div data-v3-reveal="" className="v3-sec__col">
          <p className="v3-sec__label">{v3Security.whenTitle}</p>
          <p className="v3-sec__when">{v3Security.when}</p>
          <p className="v3-sec__advice">{v3Security.advice}</p>
          <Link to={v3Security.link.to} className="v3-link v3-sec__link">
            {v3Security.link.label}
          </Link>
        </div>
      </div>
    </V3Section>
  );
}
