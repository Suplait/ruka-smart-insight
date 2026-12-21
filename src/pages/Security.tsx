import { ArrowRight, LockKeyhole } from "lucide-react";
import { GuideNavigation } from "@/components/resources/GuideNavigation";
import { ResourceLayout } from "@/components/resources/ResourceLayout";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3Prose } from "@/components/v3/ds/V3Reading";
import { V3Callout } from "@/components/v3/ds/V3Surface";
import { securityDescription, securityPath, securitySections, securityTitle } from "@/content/securityContent";

export default function Security() {
  return (
    <ResourceLayout
      catalog
      path={securityPath}
      title={securityTitle}
      description={securityDescription}
      eyebrow="Seguridad y privacidad"
      heading="Tus datos son parte de tu operación."
      lead="Conectar sistemas también exige entender qué información se usa, quién tiene acceso y qué acciones puede ejecutar cada proceso. Aquí puedes empezar esa revisión."
      showContact={false}
    >
      <div className="grid gap-8 border-t border-v3-line pt-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-20 lg:pt-12">
        <GuideNavigation label="Temas de seguridad" items={securitySections.map((section) => ({ id: section.id, title: section.title }))} />
        <div className="min-w-0 max-w-[720px]">
          <V3Callout className="flex items-start gap-3">
            <LockKeyhole size={18} className="mt-0.5 shrink-0 text-v3-accent" aria-hidden="true" />
            <p>
              Información revisada el <time dateTime="2026-10-26">26 de octubre de 2026</time>. El alcance se confirma por producto y configuración; esta página no reemplaza el acuerdo de tu empresa.
            </p>
          </V3Callout>
          {securitySections.map((section) => (
            <section id={section.id} key={section.id} className="mt-12 border-t border-v3-line pt-10 first-of-type:mt-0 first-of-type:border-t-0 lg:mt-16 lg:pt-12">
              <h2 className="v3-h2 !text-[clamp(1.5rem,1.2rem+1.2vw,2rem)]">{section.title}</h2>
              <p className="v3-lead mt-4 !text-v3-accent">{section.summary}</p>
              <V3Prose className="mt-6">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </V3Prose>
              <div className="mt-5 flex flex-wrap gap-x-7 gap-y-1">
                {section.links.map((link) =>
                  link.href.startsWith("mailto:") ? (
                    <a className="v3-text-link" href={link.href} key={link.href}>
                      {link.label}
                      <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <V3TextLink to={link.href} key={link.href}>
                      {link.label}
                    </V3TextLink>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </ResourceLayout>
  );
}
