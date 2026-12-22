import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { journeys, resourceJourney } from "@/utils/resourceJourney";

/** A normal, crawlable next step. Never gates a tool or submits its data. */
export function ResourceNextStep({ path }: { path: string }) {
  const journey = journeys[resourceJourney(path)];
  return (
    <aside data-resource-next-step className="v3-next">
      <p className="v3-page-head__eyebrow">{path.startsWith("/ayuda") ? "¿Aún no usas Ruka?" : "De esta tarea a tu operación"}</p>
      <h2 className="v3-h2 max-w-3xl">{journey.title}</h2>
      <p className="v3-body mt-4 max-w-3xl">{journey.text}</p>
      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
        <V3ButtonLink data-resource-product to={journey.href}>
          {journey.label}
        </V3ButtonLink>
        <V3TextLink to="/register">Agendar 30 min</V3TextLink>
      </div>
      <p className="v3-hint">La conversación es sin compromiso. Este recurso sigue disponible sin registrarte.</p>
    </aside>
  );
}
