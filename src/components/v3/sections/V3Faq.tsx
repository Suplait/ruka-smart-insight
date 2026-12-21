import type { SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { V3_FAQ, v3Faq } from "@/content/v3/faq";
import { trackV3 } from "@/utils/v3Onboarding";
import "@/styles/v3/faq.css";

/**
 * The ten questions as native `<details>`: they open without JavaScript, the question is the plain text of its
 * `<summary>`, and the answer is the same string the structured data carries.
 */
export function V3Faq() {
  const opened = (question: string) => (event: SyntheticEvent<HTMLDetailsElement>) => {
    if (event.currentTarget.open) trackV3("v3_faq_open", { question });
  };

  return (
    <V3Section id={v3Faq.id} labelledBy="preguntas-title" className="v3-faq">
      <div className="v3-faq__layout">
        <header className="v3-faq__head">
          <div data-v3-reveal="">
            <V3Heading id="preguntas-title" className="v3-faq__title">
              {v3Faq.title}
            </V3Heading>
          </div>
          <p data-v3-reveal="" className="v3-faq__help">
            {v3Faq.help.lead}{" "}
            <Link to={v3Faq.help.to} className="v3-link">
              {v3Faq.help.label}
            </Link>
          </p>
        </header>

        <div data-v3-reveal="" className="v3-faq__list">
          {V3_FAQ.map((item, index) => (
            <details key={item.q} open={index === 0} className="v3-faq__item" onToggle={opened(item.q)}>
              <summary className="v3-faq__q">{item.q}</summary>
              <div className="v3-faq__a">
                <p>{item.a}</p>
                {index === v3Faq.one.question ? (
                  <p className="v3-faq__more">
                    <Link to={v3Faq.one.to} className="v3-link">
                      {v3Faq.one.label}
                    </Link>
                  </p>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </V3Section>
  );
}
