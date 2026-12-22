import { ArrowUpRight } from "lucide-react";
import { useEffect, type CSSProperties } from "react";
import { CompanySection } from "@/components/company/CompanySection";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { founders, type FounderProfile } from "@/content/aboutFounders";

function Expertise({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-2" aria-label="Áreas de experiencia">
      {items.map((item) => (
        <li key={item} data-tone="neutral" className="v3-badge">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Founder({ person, index }: { person: FounderProfile; index: number }) {
  return (
    <V3Card
      as="article"
      flush
      id={`founder-${index + 1}`}
      data-v3-reveal=""
      style={{ "--v3-i": index % 4 } as CSSProperties}
      className="flex h-full flex-col"
    >
      <img
        src={person.image}
        alt={`Retrato de ${person.name}, ${person.role} de Ruka`}
        width={person.imageWidth}
        height={person.imageHeight}
        loading="eager"
        decoding="async"
        className="aspect-[4/5] w-full object-cover object-top grayscale"
      />
      <div className="flex flex-1 flex-col p-5 xl:p-6">
        <p className="v3-micro text-v3-accent">{person.role}</p>
        <h3 className="v3-h3 mt-1">{person.name}</h3>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-v3-soft">{person.bio}</p>
        <Expertise items={person.expertise} />
        <div className="mt-auto pt-4">
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn de ${person.name}`} className="v3-text-link text-sm">
            Ver LinkedIn
            <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </V3Card>
  );
}

export function AboutFounders() {
  useEffect(() => {
    // Restore author deep links after React replaces the prerendered document.
    const id = window.location.hash.slice(1);
    if (!founders.some((_, index) => id === `founder-${index + 1}`)) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <CompanySection
      id="founders"
      headingId="founders-heading"
      eyebrow="FUNDADORES"
      title="Seguimos siendo los cuatro que empezamos esto."
      lead="Casi una década después, seguimos construyendo juntos."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:gap-6 xl:grid-cols-4">
        {founders.map((founder, index) => (
          <Founder key={founder.name} person={founder} index={index} />
        ))}
      </div>
    </CompanySection>
  );
}
