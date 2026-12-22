import { Fragment, type ReactNode } from "react";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure, V3Prose } from "@/components/v3/ds/V3Reading";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";

export type LegalSection = { id: string; title: string; body: ReactNode };

function Contents({ sections }: { sections: readonly LegalSection[] }) {
  return (
    <ol>
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className="v3-toc__link">
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** A legal page: the numbered clauses as one reading column, with their index beside it. */
export function LegalDocument({ seo, title, updated, sections }: { seo: ReactNode; title: string; updated: string; sections: readonly LegalSection[] }) {
  return (
    <V3PageShell seo={seo} stickyAction={false}>
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead className="!mb-0" trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current={title} />} title={title}>
            <p className="v3-small mt-5 text-v3-muted">{updated}</p>
          </V3PageHead>

          <div className="mt-10 grid gap-10 border-t border-v3-line pt-8 lg:mt-14 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-20 lg:pt-14">
            <nav aria-label="Contenido" className="hidden lg:block">
              <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
                <Contents sections={sections} />
              </div>
            </nav>
            <div className="v3-disclosures -mt-8 lg:hidden">
              <V3Disclosure summary="Contenido" className="!border-t-0">
                <Contents sections={sections} />
              </V3Disclosure>
            </div>
            <V3Prose as="article">
              {sections.map((section) => (
                <Fragment key={section.id}>
                  <h2 id={section.id}>{section.title}</h2>
                  {section.body}
                </Fragment>
              ))}
            </V3Prose>
          </div>
        </div>
      </div>
    </V3PageShell>
  );
}
