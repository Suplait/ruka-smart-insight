import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import type { ToolFaq } from "@/content/toolGuides";

export function ToolQuestions({
  faqs,
  title = "Resuelve las dudas antes de usar la cifra.",
  returnTo = "#contenido",
  returnLabel = "Volver al cálculo ↑",
}: {
  faqs: readonly ToolFaq[];
  title?: string;
  returnTo?: string;
  returnLabel?: string;
}) {
  return (
    <section className="v3-block grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:gap-16" aria-labelledby="tool-questions-title">
      <div>
        <p className="v3-page-head__eyebrow">Preguntas frecuentes</p>
        <h2 id="tool-questions-title" className="v3-h3 max-w-sm">
          {title}
        </h2>
        <p className="v3-body mt-4 max-w-sm [[data-sii-exchange]_&]:hidden">
          Ejemplos, criterios y límites para interpretar bien el resultado.
        </p>
        <a href={returnTo} className="v3-text-link mt-3 text-sm">
          {returnLabel}
        </a>
      </div>
      <div className="v3-disclosures">
        {faqs.map((faq) => (
          <V3Disclosure key={faq.question} summary={faq.question}>
            <p>{faq.answer}</p>
          </V3Disclosure>
        ))}
      </div>
    </section>
  );
}
