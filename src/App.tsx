import React, { useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Navigate, Route, createRoutesFromElements, matchRoutes, useLocation, useRoutes } from 'react-router-dom';
import { ThemeProvider } from "@/components/theme-provider"
import { useToast } from "@/hooks/use-toast";
import { MarketingWhatsAppButton } from '@/components/MarketingWhatsAppButton';
import { extractUTMParams, saveUTMParams } from '@/utils/utmTracker';
import { LeadAttributionObserver } from "@/components/LeadAttributionObserver";
import { InternalRouteSeo } from './components/seo/InternalRouteSeo';
import { ResourceLoading } from './components/resources/ResourceLoading';

function lazyPage<Props extends object>(load: () => Promise<{ default: React.ComponentType<Props> }>) {
  let Component: React.ComponentType<Props> | undefined;
  let pending: ReturnType<typeof load> | undefined;
  const preload = () => pending ??= load().then((module) => {
    Component = module.default;
    return module;
  }, (error: unknown) => {
    // Let a later attempt fetch again instead of keeping a failed early preload.
    pending = undefined;
    throw error;
  });
  const Lazy = React.lazy(preload);

  function Page(props: Props) {
    const [Resolved] = React.useState<React.ComponentType<Props>>(() => Component ?? (Lazy as React.ComponentType<Props>));
    return <Resolved {...props} />;
  }
  return Object.assign(Page, { preload });
}

const SiiExchangeLookupTool = lazyPage(() => import("./pages/SiiExchangeLookupTool"));
const Index = lazyPage(() => import('./pages/Index'));
const Restaurantes = lazyPage(() => import('./pages/Restaurantes'));
const Hoteles = lazyPage(() => import('./pages/Hoteles'));
const Retail = lazyPage(() => import('./pages/Retail'));
const ProductoEjemplo = lazyPage(() => import('./pages/ProductoEjemplo'));
const CuentasPorPagar = lazyPage(() => import('./pages/CuentasPorPagar'));
const ConciliacionAutomatica = lazyPage(() => import('./pages/ConciliacionAutomatica'));
const Integraciones = lazyPage(() => import('./pages/Integraciones'));
const Stock = lazyPage(() => import('./pages/Stock'));
const PanelControl = lazyPage(() => import('./pages/PanelControl'));
const RegistroDeCompras = lazyPage(() => import('./pages/RegistroDeCompras'));
const Register = lazyPage(() => import('./pages/Register'));
const AboutUs = lazyPage(() => import('./pages/AboutUs'));
const TermsAndConditions = lazyPage(() => import('./pages/TermsAndConditions'));
const OnboardingSuccess = lazyPage(() => import('./pages/OnboardingSuccess'));
const NotFound = lazyPage(() => import('./pages/NotFound'));
const PromiseLanding = lazyPage(() => import('./pages/PromiseLanding'));
const PrivacyPolicy = lazyPage(() => import('./pages/PrivacyPolicy'));
const WhatsappRedirect = lazyPage(() => import('./pages/WhatsappRedirect'));
const CalendlySuccess = lazyPage(() => import('./pages/CalendlySuccess'));
const WebinarExpired = lazyPage(() => import('./pages/WebinarExpired'));
const One = lazyPage(() => import('./pages/One'));
const V3 = lazyPage(() => import('./pages/V3'));
const OneContact = lazyPage(() => import('./pages/OneContact'));
const BlogIndex = lazyPage(() => import('./pages/BlogIndex'));
const BlogArticle = lazyPage(() => import('./pages/BlogArticle'));
const CaseStudiesIndex = lazyPage(() => import('./pages/CaseStudiesIndex'));
const CaseStudyDetail = lazyPage(() => import('./pages/CaseStudyDetail'));
const IntegrationGuide = lazyPage(() => import('./pages/IntegrationGuide'));
const PurchaseProcessDossier = lazyPage(() => import('./pages/PurchaseProcessDossier'));
const Partners = lazyPage(() => import('./pages/Partners'));
const ReconciliationExample = lazyPage(() => import('./pages/ReconciliationExample'));
const Resources = lazyPage(() => import('./pages/Resources'));
const Updates = lazyPage(() => import('./pages/Updates'));
const SuppliersIndex = lazyPage(() => import('./pages/Suppliers').then(module => ({ default: module.SuppliersIndex })));
const SupplierProfile = lazyPage(() => import('./pages/Suppliers'));
const FacturacionElectronica = lazyPage(() => import('./pages/FacturacionElectronica'));
const MarginTool = lazyPage(() => import('./pages/MarginTool'));
const HelpGuide = lazyPage(() => import('./pages/Help'));
const Security = lazyPage(() => import('./pages/Security'));
const Accountants = lazyPage(() => import('./pages/Accountants'));
const PriceIndex = lazyPage(() => import('./pages/PriceIndex'));
const HelpIndex = lazyPage(() => import('./pages/Help').then(module => ({ default: module.HelpIndex })));
const Developers = lazyPage(() => import('./pages/Developers'));
const PurchaseCostTool = lazyPage(() => import('./pages/PurchaseCostTool'));
const PurchaseGuide = lazyPage(() => import('./pages/PurchaseGuides'));
const ApiGuide = lazyPage(() => import('./pages/ApiGuide'));
const Comparison = lazyPage(() => import('./pages/Compare'));
const CompareIndex = lazyPage(() => import('./pages/Compare').then(module => ({ default: module.CompareIndex })));
// The living reference of docs/design-system.md. Only in development: production builds drop the route and its code.
const DesignSystem = import.meta.env.DEV ? lazyPage(() => import('./pages/DesignSystem')) : null;
const PurchaseGuidesIndex = lazyPage(() => import('./pages/PurchaseGuides').then(module => ({ default: module.PurchaseGuidesIndex })));

const resetPageScroll = () => {
  const previousScrollBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  window.scrollTo(0, 0);
  document.documentElement.style.scrollBehavior = previousScrollBehavior;
};

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    if (hash) return;
    resetPageScroll();
  }, [pathname, hash]);

  useEffect(() => {
    if (hash) return;

    const frame = window.requestAnimationFrame(resetPageScroll);
    const timeout = window.setTimeout(resetPageScroll, 100);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [pathname, hash]);

  return null;
}

/** The landing moved from /v3 to the root: keep the visitor's query (UTMs) and hash. */
function LegacyV3Redirect() {
  const location = useLocation();
  return <Navigate replace to={{ pathname: '/', search: location.search, hash: location.hash }} />;
}

function LegacyOneRedirect() {
  const location = useLocation();
  const rawSuffix = location.pathname.slice('/works'.length);
  const suffix = rawSuffix === '/' ? '' : rawSuffix.replace(/\/$/, '');

  return (
    <Navigate
      replace
      to={{
        pathname: `/one${suffix}`,
        search: location.search,
        hash: location.hash,
      }}
    />
  );
}

const routes = createRoutesFromElements(
  <>
    <Route path="/" element={<V3 />} />
    <Route path="/proveedores" element={<SuppliersIndex />} />
    <Route path="/proveedores/pagina/:page" element={<SuppliersIndex />} />
    <Route path="/proveedores-poc/:slug" element={<SupplierProfile />} />
    <Route path="/proveedores/:slug" element={<SupplierProfile />} />
    <Route path="/v2" element={<Navigate to="/" replace />} />
    <Route path="/home-anterior" element={<Index />} />
    <Route path="/restaurantes" element={<Restaurantes />} />
    <Route path="/hoteles" element={<Hoteles />} />
    <Route path="/retail" element={<Retail />} />
    <Route path="/productos/ejemplo" element={<ProductoEjemplo />} />
    <Route path="/productos/panel-control" element={<PanelControl />} />
    <Route path="/productos/cuentas-por-pagar" element={<CuentasPorPagar />} />
    <Route path="/productos/registro-de-compras" element={<RegistroDeCompras />} />
    <Route path="/productos/conciliacion-automatica" element={<ConciliacionAutomatica />} />
    <Route path="/productos/stock" element={<Stock />} />
    <Route path="/productos/facturacion-electronica" element={<FacturacionElectronica />} />
    <Route path="/precios" element={<Navigate to="/#precios" replace />} />
    <Route path="/integraciones" element={<Integraciones />} />
    <Route path="/integraciones/:slug" element={<IntegrationGuide />} />
    <Route path="/procesos/registrar-compras-toteat" element={<PurchaseProcessDossier />} />
    <Route path="/partners" element={<Partners />} />
    <Route path="/recursos" element={<Resources />} />
    <Route path="/novedades" element={<Updates />} />
    <Route path="/guias/compras" element={<PurchaseGuidesIndex />} />
    <Route path="/guias/compras/:slug" element={<PurchaseGuide />} />
    <Route path="/desarrolladores" element={<Developers />} />
    <Route path="/desarrolladores/guias/:slug" element={<ApiGuide />} />
    <Route path="/comparar" element={<CompareIndex />} />
    <Route path="/herramientas/consultar-correo-intercambio-sii" element={<SiiExchangeLookupTool />} />
    <Route path="/herramientas/correo-tributario-sii" element={<SiiExchangeLookupTool />} />
    <Route path="/herramientas/margen-markup" element={<MarginTool />} />
    <Route path="/ayuda" element={<HelpIndex />} />
    <Route path="/seguridad" element={<Security />} />
    <Route path="/contadores" element={<Accountants />} />
    <Route path="/indice-precios-restaurantes" element={<PriceIndex />} />
    <Route path="/empieza/:slug" element={<PromiseLanding />} />
    <Route path="/ayuda/:slug" element={<HelpGuide />} />
    <Route path="/comparar/:slug" element={<Comparison />} />
    <Route path="/herramientas/costo-unitario" element={<PurchaseCostTool />} />
    <Route path="/herramientas/variacion-costos" element={<PurchaseCostTool comparison />} />
    <Route path="/herramientas/conciliar-factura-orden-recepcion" element={<ReconciliationExample />} />
    <Route path="/register" element={<Register />} />
    <Route path="/about" element={<AboutUs />} />
    <Route path="/terms" element={<TermsAndConditions />} />
    <Route path="/privacy" element={<PrivacyPolicy />} />
    <Route path="/onboarding-success" element={<OnboardingSuccess />} />
    <Route path="/calendly-success" element={<CalendlySuccess />} />
    <Route path="/whatsapp" element={<WhatsappRedirect />} />
    <Route path="/webinar" element={<WebinarExpired />} />
    <Route path="/v3/*" element={<LegacyV3Redirect />} />
    <Route path="/one" element={<One />} />
    <Route path="/one/contacto" element={<OneContact />} />
    <Route path="/blog" element={<BlogIndex />} />
    <Route path="/blog/:slug" element={<BlogArticle />} />
    <Route path="/casos-de-exito" element={<CaseStudiesIndex />} />
    <Route path="/casos-de-exito/:slug" element={<CaseStudyDetail />} />
    <Route path="/works/*" element={<LegacyOneRedirect />} />
    {DesignSystem && <Route path="/design-system" element={<DesignSystem />} />}
    <Route path="*" element={<NotFound />} />
  </>,
);

function preloadPage(pathname: string) {
  const element = matchRoutes(routes, { pathname })?.[0]?.route.element;
  return React.isValidElement(element) && typeof element.type === 'function' && 'preload' in element.type
    ? (element.type.preload as () => Promise<unknown>)()
    : undefined;
}

/** Starts loading a page's code when the visitor points at, focuses or touches a link to it. */
function PreloadOnIntent() {
  useEffect(() => {
    const onIntent = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname) return;
      preloadPage(link.pathname)?.catch(() => {
        // A failed preload is retried by the navigation itself.
      });
    };
    const options = { capture: true, passive: true };
    for (const type of ['pointerover', 'focusin', 'touchstart'] as const) document.addEventListener(type, onIntent, options);
    return () => {
      for (const type of ['pointerover', 'focusin', 'touchstart'] as const) document.removeEventListener(type, onIntent, options);
    };
  }, []);
  return null;
}

function PageRoutes() {
  const page = useRoutes(routes);
  const { pathname } = useLocation();
  return (
    <React.Suspense fallback={pathname === '/' ? null : <ResourceLoading />}>
      {page}
      <MarketingWhatsAppButton />
    </React.Suspense>
  );
}

const Toaster = React.lazy(() => import('@/components/ui/toaster').then((module) => ({ default: module.Toaster })));

function RouteToaster() {
  const { toasts } = useToast();
  if (!toasts.length) return null;
  return <React.Suspense fallback={null}><Toaster /></React.Suspense>;
}

function App() {
  useEffect(() => {
    // Capture UTM parameters on app load
    const utmParams = extractUTMParams();
    saveUTMParams(utmParams);
  }, []);

  return (
    <ThemeProvider defaultTheme="light" storageKey="ruka-theme">
      {/* Navigations run as transitions: the current page stays on screen until the next one has loaded,
          so the loading fallback never replaces a page the visitor is looking at. */}
      <BrowserRouter future={{ v7_startTransition: true }}>
        <PreloadOnIntent />
        <ScrollToTopOnRouteChange />
        <LeadAttributionObserver />
        <InternalRouteSeo />
        <PageRoutes />
      </BrowserRouter>
      <RouteToaster />
    </ThemeProvider>
  );
}

App.preloadPage = preloadPage;
export default App;
