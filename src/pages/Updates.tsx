import { ArrowUpRight } from "lucide-react";
import { ResourceLayout } from "@/components/resources/ResourceLayout";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3Badge, V3Card } from "@/components/v3/ds/V3Surface";
import { releaseNotes, updatesDescription, updatesPath, updatesTitle } from "@/content/releaseNotes";

const dateFormat = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: "UTC" });

export default function Updates() {
  return (
    <ResourceLayout
      catalog
      path={updatesPath}
      title={updatesTitle}
      description={updatesDescription}
      eyebrow="Novedades"
      heading="Lo nuevo. Y para qué te sirve."
      lead="Recursos y mejoras que ya puedes explorar. Cada novedad lleva al lugar donde usarla."
      showContact={false}
    >
      <nav aria-label="Ediciones" className="flex flex-wrap gap-x-7 text-sm">
        {releaseNotes.map((note) => (
          <a key={note.id} href={`#${note.id}`} className="v3-text-link">
            {note.label}
          </a>
        ))}
      </nav>
      {releaseNotes.map((note) => (
        <article key={note.id} id={note.id} className="v3-block grid gap-6 first-of-type:!mt-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
          <header className="flex flex-wrap items-center gap-x-4 gap-y-3 lg:sticky lg:top-28 lg:flex-col lg:items-start lg:self-start">
            <time dateTime={note.date} className="v3-small text-v3-soft">
              {dateFormat.format(new Date(`${note.date}T12:00:00Z`))}
            </time>
            <p>
              <V3Badge>{note.label}</V3Badge>
            </p>
          </header>
          <div className="min-w-0">
            <h2 className="v3-h2">{note.title}</h2>
            <p className="v3-lead mt-5">{note.summary}</p>
            <ul className="mt-10 grid gap-4 md:grid-cols-2">
              {note.changes.map((change) => (
                <V3Card as="li" key={change.href} className="flex flex-col items-start md:only:col-span-2">
                  <h3 className="v3-h3">{change.title}</h3>
                  <p className="v3-body mb-4 mt-3">{change.description}</p>
                  <V3TextLink to={change.href} arrow={false} className="mt-auto">
                    {change.link}
                    <ArrowUpRight size={18} className="shrink-0" aria-hidden="true" />
                  </V3TextLink>
                </V3Card>
              ))}
            </ul>
          </div>
        </article>
      ))}
      <p className="v3-small mt-16 max-w-[70ch] border-t border-v3-line pt-6 leading-relaxed text-v3-muted">La disponibilidad de una función de producto depende de las conexiones y permisos de tu operación. Estas notas no cambian tu plan ni anuncian habilitaciones para todas las cuentas.</p>
    </ResourceLayout>
  );
}
