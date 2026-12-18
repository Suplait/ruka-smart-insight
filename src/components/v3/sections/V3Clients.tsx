import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { V3ClientLogos } from "@/components/v3/ui/V3ClientLogos";
import { V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { v3Clients } from "@/content/v3/clients";
import { cn } from "@/lib/utils";
import "@/styles/v3/clients.css";

/** A long wordmark and a square mark of the same height do not weigh the same: even them out by proportion. */
const opticalScale = (ratio: number) => Math.min(1.5, Math.max(0.62, Math.pow(ratio / 4, -0.4)));

const stagger = (index: number) => ({ "--v3-i": index }) as CSSProperties;

/**
 * The clients room: published proof only. Two figures under one light, the real logos in a slow strip, the quote
 * as the typographic piece, and the two facts that close the room (who it connects with, who backs it).
 */
export function V3Clients() {
  const { figures, billers, supporters, cases } = v3Clients;
  return (
    <V3Section id={v3Clients.id} labelledBy="clientes-title" contained={false} className="v3-clientes">
      <div aria-hidden="true" className="v3-clientes__light" />

      <div className="v3-container v3-clientes__top">
        <div data-v3-reveal="">
          <V3Heading id="clientes-title" className="v3-clientes__title">
            {v3Clients.title}
          </V3Heading>
        </div>
        <ul className="v3-clientes__figures">
          {figures.map((figure, index) => (
            <li key={figure.value} data-v3-reveal="" style={stagger(index + 1)} className="v3-clientes__figure">
              <p>
                <strong className="v3-clientes__num">{figure.value}</strong> <span className="v3-clientes__unit">{figure.label}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* One slow strip. The second copy only closes the loop: it is decorative and leaves when motion is reduced. */}
      <div data-v3-reveal="fade" className="v3-clientes__strip">
        <div className="v3-clientes__track">
          <V3ClientLogos className="v3-clientes__logos" />
          <div aria-hidden="true" data-nosnippet="" className="v3-clientes__echo">
            <V3ClientLogos className="v3-clientes__logos" label="" />
          </div>
        </div>
      </div>

      <div className="v3-container">
        <figure className="v3-clientes__quote">
          <blockquote data-v3-reveal="" className="v3-clientes__words">
            <p>«{v3Clients.quote}»</p>
          </blockquote>
          <figcaption data-v3-reveal="" style={stagger(1)} className="v3-clientes__by">
            <span aria-hidden="true" className="v3-clientes__dash" />
            <span className="v3-clientes__who">
              <strong>{v3Clients.author.name}</strong>
              <span>{v3Clients.author.role}</span>
            </span>
            <Link to={cases.to} className="v3-clientes__more">
              {cases.label}
              <ArrowRight aria-hidden="true" strokeWidth={2} />
            </Link>
          </figcaption>
        </figure>

        <div className="v3-clientes__base">
          <div data-v3-reveal="" className="v3-clientes__fact">
            <h3 className="v3-clientes__h3">{billers.title}</h3>
            <div className="v3-clientes__list">
              <ul className="v3-clientes__names">
                {billers.names.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <Link to={billers.link.to} className="v3-clientes__more">
                {billers.link.label}
                <ArrowRight aria-hidden="true" strokeWidth={2} />
              </Link>
            </div>
          </div>
          <div data-v3-reveal="" className="v3-clientes__fact">
            <h3 className="v3-clientes__h3">{supporters.title}</h3>
            <ul className="v3-clientes__backers">
              {supporters.items.map((item) => (
                <li key={item.name}>
                  <img
                    src={item.logo}
                    alt={item.name}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    className={cn("v3-clientes__backer", item.ink ? "is-ink" : "is-tile")}
                    style={{ "--v3-clientes-k": opticalScale(item.width / item.height).toFixed(2) } as CSSProperties}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </V3Section>
  );
}
