import type { ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { Helmet } from "react-helmet";
import { StaticRouter } from "react-router-dom/server";
import AboutUs from "@/pages/AboutUs";
import CuentasPorPagar from "@/pages/CuentasPorPagar";
import ConciliacionAutomatica from "@/pages/ConciliacionAutomatica";
import Hoteles from "@/pages/Hoteles";
import Integraciones from "@/pages/Integraciones";
import V3 from "@/pages/V3";
import PanelControl from "@/pages/PanelControl";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import ProductoEjemplo from "@/pages/ProductoEjemplo";
import Register from "@/pages/Register";
import Restaurantes from "@/pages/Restaurantes";
import Retail from "@/pages/Retail";
import RegistroDeCompras from "@/pages/RegistroDeCompras";
import Stock from "@/pages/Stock";
import TermsAndConditions from "@/pages/TermsAndConditions";
import One from "@/pages/One";
import OneContact from "@/pages/OneContact";
import BlogIndex from "@/pages/BlogIndex";
import CaseStudiesIndex from "@/pages/CaseStudiesIndex";
import CaseStudyDetail from "@/pages/CaseStudyDetail";
import { caseStudies, caseStudiesDescription, caseStudiesPath, caseStudiesTitle, caseStudyPath } from "@/content/caseStudies/studies";
import BlogArticle from "@/pages/BlogArticle";
import { blogPosts } from "@/content/blog/posts";
import IntegrationGuide from "@/pages/IntegrationGuide";
import PurchaseProcessDossier, { purchaseDossierPath, purchaseDossierDescription } from "@/pages/PurchaseProcessDossier";
import Partners from "@/pages/Partners";
import { partnersPath, partnersDescription } from "@/content/partnersContent";
import ReconciliationExample from "@/pages/ReconciliationExample";
import Resources from "@/pages/Resources";
import Updates from "@/pages/Updates";
import { updatesPath, updatesTitle, updatesDescription } from "@/content/releaseNotes";
import { SuppliersIndex, SupplierProfileView } from "@/pages/Suppliers";
import { suppliersPath, suppliersTitle, suppliersDescription } from "@/components/suppliers/SuppliersIndex";
import SiiExchangeLookupTool from "@/pages/SiiExchangeLookupTool";
import { siiExchangePath, siiExchangeTitle, siiExchangeDescription } from "@/content/siiExchange";
import suppliers from "../config/supplier-profiles.json";
import { supplierListing } from "./utils/supplierListing.mjs";
import FacturacionElectronica from "@/pages/FacturacionElectronica";
import MarginTool, { marginPath, marginTitle, marginDescription } from "@/pages/MarginTool";
import HelpGuide, { HelpIndex, helpPath, helpTitle, helpDescription, helpReviewedAt } from "@/pages/Help";
import helpGuides from "@/content/helpGuides.json";
import Security from "@/pages/Security";
import { securityPath, securityTitle, securityDescription } from "@/content/securityContent";
import Accountants, { accountantsPath, accountantsTitle, accountantsDescription } from "@/pages/Accountants";
import PriceIndex, { priceIndexPath, priceIndexTitle, priceIndexDescription } from "@/pages/PriceIndex";
import { billingPath, billingContent } from "@/content/billingContent";
import Developers from "@/pages/Developers";
import PurchaseCostTool from "@/pages/PurchaseCostTool";
import PurchaseGuide, { PurchaseGuidesIndex, purchaseGuidesPath, purchaseGuidesTitle, purchaseGuidesDescription } from "@/pages/PurchaseGuides";
import purchaseGuides from "@/content/purchaseGuides.json";
import ApiGuide, { apiGuidePath, apiReviewDate } from "@/pages/ApiGuide";
import apiGuides from "@/content/apiGuides.json";
import Comparison, { CompareIndex } from "@/pages/Compare";
import comparisons from "@/content/comparisons.json";
import { reconciliationExamplePath } from "@/utils/reconciliationExample";
import integrationGuides from "@/content/integrationGuides.json";
import internalRoutes from "@/content/internalRouteSeo.json";
import { promisePath, v3Promises } from "@/content/v3/promises";
import PromiseLanding from "@/pages/PromiseLanding";
import { InternalRouteSeo } from "@/components/seo/InternalRouteSeo";

const pages: Record<string, ComponentType> = {
  "/": V3,
  "/about": AboutUs,
  "/register": Register,
  "/restaurantes": Restaurantes,
  "/hoteles": Hoteles,
  "/retail": Retail,
  "/productos/ejemplo": ProductoEjemplo,
  "/productos/panel-control": PanelControl,
  "/productos/cuentas-por-pagar": CuentasPorPagar,
  "/productos/registro-de-compras": RegistroDeCompras,
  "/productos/conciliacion-automatica": ConciliacionAutomatica,
  "/productos/stock": Stock,
  "/integraciones": Integraciones,
  "/privacy": PrivacyPolicy,
  "/terms": TermsAndConditions,
  "/one": One,
  "/one/contacto": OneContact,
  "/blog": BlogIndex,
  [caseStudiesPath]: CaseStudiesIndex,
  "/recursos": Resources,
  [updatesPath]: Updates,
  [suppliersPath]: SuppliersIndex,
  [siiExchangePath]: SiiExchangeLookupTool,
  [billingPath]: FacturacionElectronica,
  [marginPath]: MarginTool,
  [helpPath]: HelpIndex,
  [securityPath]: Security,
  [accountantsPath]: Accountants,
  [priceIndexPath]: PriceIndex,
  "/comparar": CompareIndex,
  [purchaseGuidesPath]: PurchaseGuidesIndex,
  "/desarrolladores": Developers,
  "/herramientas/costo-unitario": PurchaseCostTool,
  "/herramientas/variacion-costos": () => <PurchaseCostTool comparison />,
  [purchaseDossierPath]: PurchaseProcessDossier,
  [partnersPath]: Partners,
  [reconciliationExamplePath]: ReconciliationExample,
};

for (const guide of integrationGuides) {
  pages[`/integraciones/${guide.slug}`] = () => <IntegrationGuide guide={guide} />;
}
for (const guide of purchaseGuides) {
  pages[`${purchaseGuidesPath}/${guide.slug}`] = () => <PurchaseGuide guide={guide} />;
}

export const discoveryEntries = [
  { path: caseStudiesPath, title: caseStudiesTitle, description: caseStudiesDescription, lastmod: caseStudies[0]?.datePublished ?? "2026-12-16" },
  ...caseStudies.map(study => ({ path: caseStudyPath(study.slug), title: study.metaTitle, description: study.metaDescription, lastmod: study.datePublished })),
  { path: updatesPath, title: updatesTitle, description: updatesDescription, lastmod: "2026-10-26" },
  { path: siiExchangePath, title: siiExchangeTitle, description: siiExchangeDescription, lastmod: "2026-12-15", priority: 0.9 },
  { path: suppliersPath, title: suppliersTitle, description: suppliersDescription, lastmod: "2026-10-26" },
  ...supplierListing(suppliers).pages.slice(1).map((_, index) => ({ path: `${suppliersPath}/pagina/${index + 2}`, title: `Proveedores · página ${index + 2}`, description: `Página ${index + 2} del directorio de empresas, RUT y actividades económicas.`, lastmod: "2026-10-26" })),
  ...suppliers.map(profile => ({ path: `${suppliersPath}/${profile.slug}`, title: `${profile.name}: RUT y razón social`, description: profile.summary, lastmod: profile.reviewedAt })),
  { path: securityPath, title: securityTitle, description: securityDescription, lastmod: "2026-10-26" },
  { path: accountantsPath, title: accountantsTitle, description: accountantsDescription, lastmod: "2026-10-26" },
  { path: priceIndexPath, title: priceIndexTitle, description: priceIndexDescription, lastmod: "2026-12-22" },
  { path: helpPath, title: helpTitle, description: helpDescription, lastmod: helpReviewedAt },
  ...helpGuides.map(guide => ({ path: `${helpPath}/${guide.slug}`, title: guide.title, description: guide.description, lastmod: helpReviewedAt })),
  { path: marginPath, title: marginTitle, description: marginDescription, lastmod: "2026-10-26" },
  { path: billingPath, title: billingContent.name, description: billingContent.description, lastmod: "2026-10-26" },
  { path: "/comparar", title: "Comparar soluciones", description: "Software y enfoques por tarea: compras, documentos y operación.", lastmod: "2026-10-26" },
  ...comparisons.map(item => ({ path: `/comparar/${item.slug}`, title: item.title, description: item.description, lastmod: item.reviewedAt })),
  ...apiGuides.map(guide => ({ path: `${apiGuidePath}/${guide.slug}`, title: guide.title, description: guide.description, lastmod: apiReviewDate })),
  { path: purchaseGuidesPath, title: purchaseGuidesTitle, description: purchaseGuidesDescription, lastmod: "2026-10-26" },
  ...purchaseGuides.map(guide => ({ path: `${purchaseGuidesPath}/${guide.slug}`, title: guide.title, description: guide.description, lastmod: guide.reviewedAt })),
  { path: "/desarrolladores", title: "Desarrolladores e integradores", description: "API de compras, clasificación, documentos y webhooks para conectar Ruka con dashboards y sistemas propios.", lastmod: "2026-10-26" },
  { path: "/recursos", title: "Recursos por tarea", description: "Calculadoras, guías y ejemplos para compras, costos e integraciones.", lastmod: "2026-10-26" },
  { path: "/herramientas/costo-unitario", title: "Calculadora de costo unitario", description: "Calcula el costo neto por kilo, litro o unidad, con IVA y descuento configurables. Cálculo local sin registro.", lastmod: "2026-10-26" },
  { path: "/herramientas/variacion-costos", title: "Comparador de costos de compra", description: "Compara dos compras en una misma unidad y moneda, sin enviar los datos al servidor.", lastmod: "2026-10-26" },
  { path: partnersPath, title: "Para consultoras de restaurantes", description: partnersDescription, lastmod: "2026-10-15" },
  { path: purchaseDossierPath, title: "Registrar compras en Toteat: guía para tu equipo", description: purchaseDossierDescription, lastmod: "2026-10-15" },
  ...integrationGuides.map((guide) => ({ path: `/integraciones/${guide.slug}`, title: `Ruka y ${guide.name}`, description: guide.description, lastmod: guide.reviewedAt })),
  { path: reconciliationExamplePath, title: "Conciliador de factura, orden y recepción en CSV", description: "Compara tus archivos localmente, revisa diferencias y descarga el resultado. Sin registro ni envío de documentos al servidor.", lastmod: "2026-10-15" },
];

for (const study of caseStudies) {
  pages[caseStudyPath(study.slug)] = () => <CaseStudyDetail study={study} />;
}
for (const post of blogPosts) {
  pages[`/blog/${post.slug}`] = () => <BlogArticle post={post} />;
}
for (const profile of suppliers) {
  pages[`${suppliersPath}/${profile.slug}`] = () => <SupplierProfileView profile={profile} />;
}
supplierListing(suppliers).pages.forEach((page, index) => {
  pages[index === 0 ? suppliersPath : `${suppliersPath}/pagina/${index + 1}`] = () => <SuppliersIndex page={index + 1} entries={page.entries} />;
});
for (const guide of helpGuides) {
  pages[`${helpPath}/${guide.slug}`] = () => <HelpGuide guide={guide} />;
}
for (const guide of apiGuides) {
  pages[`${apiGuidePath}/${guide.slug}`] = () => <ApiGuide guide={guide} />;
}
for (const comparison of comparisons) {
  pages[`/comparar/${comparison.slug}`] = () => <Comparison comparison={comparison} />;
}

// Pages that answer an ad: prerendered like the rest, and kept out of search, the sitemap and llms.txt.
for (const promise of v3Promises) pages[promisePath(promise.slug)] = PromiseLanding;

// Operational routes keep their existing client-only flow. Render a safe shell,
// not the home page or a form with fabricated lead/session state.
for (const [routePath, metadata] of Object.entries(internalRoutes)) {
  pages[routePath] = () => (
    <>
      <InternalRouteSeo />
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1>{metadata.heading}</h1>
        <p>{metadata.description}</p>
        <noscript>Activa JavaScript para continuar en esta página.</noscript>
      </main>
    </>
  );
}

/** Page module of each prerendered route, most specific first. Ruka One and the archived home keep their own delivery. */
const routeModules: readonly (readonly [route: RegExp, page: string])[] = [
  [/^\/$/, "V3"],
  [/^\/about$/, "AboutUs"],
  [/^\/register$/, "Register"],
  [/^\/restaurantes$/, "Restaurantes"],
  [/^\/hoteles$/, "Hoteles"],
  [/^\/retail$/, "Retail"],
  [/^\/productos\/ejemplo$/, "ProductoEjemplo"],
  [/^\/productos\/panel-control$/, "PanelControl"],
  [/^\/productos\/cuentas-por-pagar$/, "CuentasPorPagar"],
  [/^\/productos\/registro-de-compras$/, "RegistroDeCompras"],
  [/^\/productos\/conciliacion-automatica$/, "ConciliacionAutomatica"],
  [/^\/productos\/stock$/, "Stock"],
  [/^\/productos\/facturacion-electronica$/, "FacturacionElectronica"],
  [/^\/integraciones$/, "Integraciones"],
  [/^\/integraciones\//, "IntegrationGuide"],
  [/^\/procesos\/registrar-compras-toteat$/, "PurchaseProcessDossier"],
  [/^\/privacy$/, "PrivacyPolicy"],
  [/^\/terms$/, "TermsAndConditions"],
  [/^\/blog$/, "BlogIndex"],
  [/^\/blog\//, "BlogArticle"],
  [/^\/casos-de-exito$/, "CaseStudiesIndex"],
  [/^\/casos-de-exito\//, "CaseStudyDetail"],
  [/^\/partners$/, "Partners"],
  [/^\/recursos$/, "Resources"],
  [/^\/novedades$/, "Updates"],
  [/^\/proveedores(\/|$)/, "Suppliers"],
  [/^\/ayuda(\/|$)/, "Help"],
  [/^\/seguridad$/, "Security"],
  [/^\/contadores$/, "Accountants"],
  [/^\/indice-precios-restaurantes$/, "PriceIndex"],
  [/^\/empieza\//, "PromiseLanding"],
  [/^\/comparar(\/|$)/, "Compare"],
  [/^\/guias\/compras(\/|$)/, "PurchaseGuides"],
  [/^\/desarrolladores$/, "Developers"],
  [/^\/desarrolladores\/guias\//, "ApiGuide"],
  [/^\/herramientas\/consultar-correo-intercambio-sii$/, "SiiExchangeLookupTool"],
  [/^\/herramientas\/margen-markup$/, "MarginTool"],
  [/^\/herramientas\/(costo-unitario|variacion-costos)$/, "PurchaseCostTool"],
  [/^\/herramientas\/conciliar-factura-orden-recepcion$/, "ReconciliationExample"],
];

/** Prerendered routes whose lazy chunk and stylesheets are linked in the head: route → key of the Vite manifest. */
export const routeEntries: Record<string, string> = Object.fromEntries(
  Object.keys(pages).flatMap((route) => {
    const page = routeModules.find(([pattern]) => pattern.test(route))?.[1];
    return page ? [[route, `src/pages/${page}.tsx`]] : [];
  }),
);

export const prerenderPaths = Object.keys(pages);
export const blogSitemapEntries = [
  { path: "/blog", lastmod: [...blogPosts].map((post) => post.dateModified).sort().at(-1) ?? "2026-10-09" },
  ...blogPosts.map((post) => ({ path: `/blog/${post.slug}`, lastmod: post.dateModified })),
];
export const blogLlmsEntries = blogPosts.map((post) => ({
  title: post.title,
  path: `/blog/${post.slug}`,
  description: post.excerpt,
}));

export { PRICES_BODY, renderPricesFrame } from "@/prices/frame";

export function renderPrerenderedPage(path: string) {
  const Page = pages[path];
  if (!Page) throw new Error(`No prerender page registered for ${path}`);

  const html = renderToString(
    <StaticRouter location={path}>
      <Page />
    </StaticRouter>,
  );
  const helmet = Helmet.renderStatic();
  const head = [
    helmet.title.toString(),
    helmet.meta.toString(),
    helmet.link.toString(),
    helmet.script.toString(),
    helmet.style.toString(),
    helmet.noscript.toString(),
  ]
    .filter(Boolean)
    .join("\n    ");

  return {
    html,
    head,
    htmlAttributes: helmet.htmlAttributes.toString(),
  };
}
