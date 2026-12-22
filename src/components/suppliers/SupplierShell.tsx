import type { ReactNode } from "react";
import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { ResourceNextStep } from "@/components/resources/ResourceNextStep";

export function SupplierShell({ path, title, description, name, children, faqs = [], entity, directory = false }: {
  path: string; title: string; description: string; name: string; children: ReactNode;
  faqs?: { question: string; answer: string }[];
  entity?: Record<string, unknown> & { "@id": string };
  directory?: boolean;
}) {
  const parents = [{ label: "Ruka", to: "/" }, { label: "Recursos", to: "/recursos" }];
  return (
    <V3PageShell
      stickyAction={false}
      seo={<MarketingSeo path={path} title={title} description={description} name={name} primaryEntity={entity} faqs={faqs} />}
    >
      <div id="contenido" className="v3-page">
        <div className="v3-container">
          <V3Trail
            className="mb-5"
            parents={directory ? parents : [...parents, { label: "Directorio de proveedores", to: "/proveedores" }]}
            current={directory ? "Directorio de proveedores" : name}
          />
          {children}
          <ResourceNextStep path={path} />
        </div>
      </div>
    </V3PageShell>
  );
}
