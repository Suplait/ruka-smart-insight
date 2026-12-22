import { useId } from "react";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import questions from "@/content/acquisitionFaq.json";

export function AcquisitionFAQ() {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <header className="mb-8">
        <p className="v3-page-head__eyebrow">Antes de partir</p>
        <h2 id={headingId} className="v3-h2">
          Preguntas antes de poner Ruka a trabajar.
        </h2>
      </header>

      <div className="v3-disclosures">
        {questions.map((item) => (
          <V3Disclosure key={item.question} heading="h3" summary={item.question}>
            {item.answer}
          </V3Disclosure>
        ))}
      </div>
    </section>
  );
}
