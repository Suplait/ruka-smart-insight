import type { CaseStudy } from "./types";

export const caseStudiesPath = "/casos-de-exito";
export const caseStudiesTitle = "Casos de éxito: compras y pagos a proveedores | Ruka";
export const caseStudiesDescription = "Conoce cómo empresas de retail y turismo en Chile ordenaron sus compras, recepciones y pagos a proveedores con Ruka. Con cifras y testimonios de cada equipo.";

const files = import.meta.glob<CaseStudy>("./data/*.ts", { eager: true, import: "default" });
const studies = Object.values(files);
const slugs = new Set<string>();
for (const study of studies) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(study.slug) || slugs.has(study.slug)) {
    throw new Error(`Slug de caso de éxito inválido o duplicado: ${study.slug}`);
  }
  slugs.add(study.slug);
}

export const caseStudies = studies.filter((study) => study.status === "published")
  .sort((a, b) => b.datePublished.localeCompare(a.datePublished) || a.slug.localeCompare(b.slug));
export const caseStudyPath = (slug: string) => `${caseStudiesPath}/${slug}`;
export const getCaseStudy = (slug: string | undefined) => caseStudies.find((study) => study.slug === slug);
