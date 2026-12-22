import { ArrowRight, FileText } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { billingDocuments } from "@/content/billingExperience";

export function BillingDocumentGuide() {
  const [selected, setSelected] = useState("ventas");
  return (
    <section
      id="documentos"
      aria-labelledby="billing-documents-title"
      className="v3-section"
    >
      <div className="v3-container">
        <header className="v3-section__head">
          <h2
            id="billing-documents-title"
            className="v3-h2"
          >
            ¿Qué necesitas documentar?
          </h2>
          <p className="v3-lead v3-section__lead">
            Parte por el trabajo que haces. Ruka contempla distintos
            documentos, según la habilitación y configuración de tu empresa.
          </p>
        </header>
        <Tabs value={selected} onValueChange={setSelected}>
          <TabsList
            aria-label="Documentos según tu operación"
            className="v3-seg h-auto max-sm:!grid max-sm:!w-full max-sm:grid-cols-2"
          >
            {billingDocuments.map((group) => (
              <TabsTrigger
                key={group.id}
                value={group.id}
                className="v3-seg__item data-[state=active]:shadow-none max-sm:!whitespace-normal max-sm:!px-2"
              >
                {group.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {billingDocuments.map((group) => (
            <TabsContent
              key={group.id}
              value={group.id}
              forceMount
              hidden={selected !== group.id}
              className="v3-card v3-card--panel mt-4 data-[state=inactive]:hidden lg:!p-12"
            >
              <div className="grid gap-9 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
                <div>
                  <h3 className="v3-h3 max-w-lg lg:!text-[1.75rem]">
                    {group.title}
                  </h3>
                  <p className="v3-body mt-4">
                    {group.description}
                  </p>
                  <dl className="mt-8 space-y-6">
                    <div>
                      <dt className="text-sm font-semibold text-v3-accent">
                        Lo que preparas
                      </dt>
                      <dd className="mt-2 leading-7 text-v3-soft">{group.prepare}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold text-v3-accent">
                        Lo que queda disponible
                      </dt>
                      <dd className="mt-2 leading-7 text-v3-soft">{group.result}</dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <ul className="grid gap-3">
                    {group.documents.map((document) => (
                      <li key={document.name} className="flex gap-4 rounded-v3-md border border-v3-line bg-v3-sunk p-5">
                        <FileText
                          size={22}
                          className="mt-1 shrink-0 text-v3-accent"
                          aria-hidden="true"
                        />
                        <div>
                          <h4 className="font-semibold text-v3-fg">
                            {document.name}
                          </h4>
                          <p className="mt-1 text-sm leading-6 text-v3-soft">
                            {document.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="v3-hint !mt-5">
                    {group.note}
                  </p>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
        <a
          href="#preparar"
          className="v3-text-link mt-5"
        >
          Qué necesito para empezar <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
