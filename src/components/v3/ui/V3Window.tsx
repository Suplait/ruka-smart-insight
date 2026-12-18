import {
  ArrowRight,
  Banknote,
  Bell,
  BookText,
  Box,
  Building2,
  ChartNoAxesCombined,
  ChartPie,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardCheck,
  CloudUpload,
  CreditCard,
  FileMinus,
  FileText,
  Hourglass,
  House,
  ListChecks,
  Moon,
  Package,
  PanelLeft,
  Paperclip,
  Receipt,
  Scale,
  Search,
  Settings,
  ShoppingBasket,
  Sparkles,
  Store,
  TrendingUp,
  TriangleAlert,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Fragment, useRef, type CSSProperties, type ReactNode } from "react";
import { V3_CHOOSE_SCREEN, V3_PHASES } from "@/content/v3/portal";
import { cn } from "@/lib/utils";
import { V3Logo } from "./V3Logo";
import { useWidthFallback, type V3WidthStep } from "./v3Container";

/**
 * Marks a replica as a picture of the product, not a set of controls: hidden from assistive technology and inert.
 * Spread it on the element: `<div {...V3_DECORATIVE}>`. (`inert` is spread because React 18 does not type it yet.)
 */
// eslint-disable-next-line react-refresh/only-export-components
export const V3_DECORATIVE = { "aria-hidden": true, inert: "" } as const;

/* ------------------------------------------------------------------ App window */

type MenuChild = { label: string; icon: LucideIcon };
type MenuEntry = { section: string } | { label: string; icon: LucideIcon; children?: readonly MenuChild[] };

/**
 * The sidebar of the app as a new account sees it (ruka_v3 app/services/workspaces/menu.rb:30-108):
 * same order, labels and lucide icons. Only the groups a visitor can land on list their children.
 */
const MENU = [
  { label: "Inicio", icon: House },
  { section: "Operación" },
  {
    label: "Compras",
    icon: Receipt,
    children: [
      { label: "Facturas", icon: FileText },
      { label: "Anexos", icon: Paperclip },
      { label: "NC sin vincular", icon: FileMinus },
      { label: "Carga manual", icon: CloudUpload },
    ],
  },
  { label: "Ventas", icon: TrendingUp, children: [] },
  {
    label: "Pagos",
    icon: Wallet,
    children: [
      { label: "Cuentas por pagar", icon: Wallet },
      { label: "Historial de pagos", icon: Banknote },
      { label: "Borradores de pago", icon: FileText },
      { label: "Antigüedad CxP", icon: Hourglass },
    ],
  },
  { label: "Analítica", icon: ChartNoAxesCombined, children: [] },
  { section: "Datos" },
  { label: "Proveedores", icon: Users },
  {
    label: "Prod. y Serv.",
    icon: Box,
    children: [
      { label: "Mermas y rendimientos", icon: Scale },
      { label: "Insumos maestros", icon: ShoppingBasket },
      { label: "Items facturas", icon: Package },
      { label: "Control de precios", icon: ClipboardCheck },
      { label: "Alertas de precio", icon: TriangleAlert },
    ],
  },
  { label: "Costeo", icon: ChartPie },
  { label: "Cuentas contables", icon: BookText },
  { section: "Administración" },
  { label: "Mi suscripción", icon: CreditCard },
  { label: "Configuración", icon: Settings, children: [] },
] as const satisfies readonly MenuEntry[];

/** Every place of the menu a window can show as current. */
export type V3AppMenuItem =
  | "Inicio"
  | "Facturas"
  | "Anexos"
  | "NC sin vincular"
  | "Carga manual"
  | "Cuentas por pagar"
  | "Historial de pagos"
  | "Borradores de pago"
  | "Antigüedad CxP"
  | "Proveedores"
  | "Mermas y rendimientos"
  | "Insumos maestros"
  | "Items facturas"
  | "Control de precios"
  | "Alertas de precio"
  | "Costeo"
  | "Cuentas contables"
  | "Mi suscripción";

/** The demo tenant of the product: the only business the app windows show. */
const TENANT = { account: "Los Aromos SpA", company: "Café Los Aromos", initials: "CR", firstSteps: "2 de 5" } as const;

const isSection = (entry: MenuEntry): entry is { section: string } => "section" in entry;
const holds = (entry: MenuEntry, active: string) => !isSection(entry) && (entry.label === active || Boolean(entry.children?.some((child) => child.label === active)));

function AppSidebar({ active }: { active: V3AppMenuItem }) {
  return (
    <div {...V3_DECORATIVE} className="v3-app__sidebar">
      <div className="v3-app__side-head">
        <V3Logo variant="light" height={22} label="" />
        <span className="v3-app__side-toggle">
          <PanelLeft />
        </span>
      </div>
      <div className="v3-app__nav">
        {MENU.map((entry: MenuEntry) => {
          if (isSection(entry)) {
            return (
              <p key={entry.section} className="v3-app__nav-title">
                {entry.section}
              </p>
            );
          }
          const Icon = entry.icon;
          const open = Boolean(entry.children?.some((child) => child.label === active));
          const current = entry.label === active || open;
          return (
            <Fragment key={entry.label}>
              <div className={cn("v3-app__nav-item", current && "is-active")}>
                <Icon strokeWidth={1.75} />
                <span className="v3-app__nav-label">{entry.label}</span>
                {entry.children ? open ? <ChevronUp className="v3-app__nav-chevron" /> : <ChevronDown className="v3-app__nav-chevron" /> : null}
              </div>
              {open ? (
                <div className="v3-app__nav-children">
                  {entry.children?.map((child) => {
                    const ChildIcon = child.icon;
                    return (
                      <div key={child.label} className={cn("v3-app__nav-child", child.label === active && "is-active")}>
                        <ChildIcon strokeWidth={1.75} />
                        <span className="v3-app__nav-label">{child.label}</span>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </Fragment>
          );
        })}
      </div>
      <div className="v3-app__side-foot">
        <div className="v3-app__nav-item">
          <ListChecks strokeWidth={1.75} />
          <span className="v3-app__nav-label">Primeros pasos</span>
          <span className="v3-app__progress">{TENANT.firstSteps}</span>
        </div>
      </div>
    </div>
  );
}

/** The sidebar collapsed to its 56px icon rail: the real state of the collapse button. */
function AppSideRail({ active }: { active: V3AppMenuItem }) {
  return (
    <div {...V3_DECORATIVE} className="v3-app__siderail">
      <span className="v3-app__siderail-logo">
        <V3Logo variant="light" glyphOnly height={24} label="" />
      </span>
      {MENU.map((entry: MenuEntry) => {
        if (isSection(entry)) return <span key={entry.section} className="v3-app__siderail-sep" />;
        const Icon = entry.icon;
        return (
          <span key={entry.label} className={cn("v3-app__siderail-item", holds(entry, active) && "is-active")}>
            <Icon strokeWidth={1.75} />
          </span>
        );
      })}
    </div>
  );
}

function AppTopbar() {
  return (
    <>
      <div {...V3_DECORATIVE} className="v3-app__topbar">
        <span className="v3-app__search">
          <Search />
          <span>Buscar en Ruka…</span>
          <span className="v3-app__kbd">S</span>
        </span>
        <span className="v3-app__pill">
          <Building2 />
          <span>{TENANT.account}</span>
        </span>
        <span className="v3-app__spacer" />
        <span className="v3-app__pill v3-app__pill--store">
          <Store />
          <span>{TENANT.company}</span>
        </span>
        <span className="v3-app__iconbtn">
          <Moon />
        </span>
        <span className="v3-app__iconbtn">
          <Bell />
        </span>
        <span className="v3-app__avatar">{TENANT.initials}</span>
      </div>
      <div {...V3_DECORATIVE} className="v3-app__mtopbar">
        <V3Logo variant="light" glyphOnly height={22} label="" />
        <span className="v3-app__mtopbar-name">{TENANT.account}</span>
        <span className="v3-app__avatar">{TENANT.initials}</span>
      </div>
    </>
  );
}

/** The widths of the container queries of `.v3-app`, for browsers without them. */
const APP_WIDTHS: readonly V3WidthStep[] = [
  [639, "v3-app--mobile"],
  [1100, "v3-app--compact v3-app--wide"],
];

type V3AppWindowProps = {
  /** Menu entry shown as current. Default «Cuentas por pagar». */
  active?: V3AppMenuItem;
  /** Accessible name of the window. */
  label?: string;
  /** Force the collapsed layout (icon rail, no assistant) regardless of width. */
  compact?: boolean;
  /** Force the phone layout (no sidebar, compact top bar) regardless of width. */
  mobile?: boolean;
  className?: string;
  /** Content of the main panel. Style it with the `.v3-app-*` classes. */
  children: ReactNode;
};

/**
 * The real shell of Ruka in its light theme: sidebar with the current menu, top bar and the «Asistente» rail.
 * It adapts to its own width (container `v3-app`): full at 1101px and up, icon rail down to 640px, phone below.
 * Height follows the content unless the window's class sets `--v3-window-h`.
 */
export function V3AppWindow({ active = "Cuentas por pagar", label = "Ruka · negocio de ejemplo", compact = false, mobile = false, className, children }: V3AppWindowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const fallback = useWidthFallback(ref, APP_WIDTHS, "v3-app--wide");
  return (
    <div ref={ref} role="group" aria-label={label} className={cn("v3-window v3-app", compact && "v3-app--compact", mobile && "v3-app--mobile", fallback, className)}>
      <div className="v3-app__shell">
        <AppSidebar active={active} />
        <AppSideRail active={active} />
        <div className="v3-app__main">
          <AppTopbar />
          <div className="v3-app__content">{children}</div>
        </div>
        <div {...V3_DECORATIVE} className="v3-app__assistant">
          <Sparkles strokeWidth={1.75} />
          <span>Asistente</span>
          <ChevronLeft />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Portal window */

const PORTAL_WIDTHS: readonly V3WidthStep[] = [[720, "v3-portal--narrow"]];

type V3PortalWindowProps = {
  /** Current step, 1 to 5: Elige · Prueba · Tu cuenta · Tu negocio · Conexión SII. Earlier steps are filled. */
  step: 1 | 2 | 3 | 4 | 5;
  /** Fill of the current segment, 0 to 1 («Tu cuenta» advances in thirds). Default 1. */
  progress?: number;
  /** Accessible name of the window. */
  label?: string;
  className?: string;
  /** The screen of the step. Style it with the `.v3-so-*` classes. */
  children: ReactNode;
};

/**
 * The self-onboarding portal in its light theme: logo, the five-segment rail and «Entrar a Ruka».
 * There is deliberately no browser address bar: the domain rule is said in text, never drawn.
 */
export function V3PortalWindow({ step, progress = 1, label = "Portal de inicio de Ruka · ejemplo", className, children }: V3PortalWindowProps) {
  const current = step - 1;
  const ref = useRef<HTMLDivElement>(null);
  const fallback = useWidthFallback(ref, PORTAL_WIDTHS);
  return (
    <div ref={ref} role="group" aria-label={label} className={cn("v3-window v3-portal", fallback, className)}>
      <div className="v3-portal__frame">
        <div {...V3_DECORATIVE} className="v3-portal__top">
          <span className="v3-portal__brand">
            <V3Logo variant="light" height={20} label="" />
          </span>
          <ol className="v3-so-rail v3-portal__rail">
            {V3_PHASES.map((phase, index) => {
              const fill = index < current ? 1 : index === current ? Math.min(1, Math.max(0, progress)) : 0;
              return (
                <li key={phase.key} className={cn(index < current && "is-done", index === current && "is-current")} style={{ "--p": fill } as CSSProperties}>
                  <span className="v3-so-rail__seg">
                    <span />
                  </span>
                  <span className="v3-so-rail__label">{phase.label}</span>
                </li>
              );
            })}
          </ol>
          <span className="v3-portal__signin">
            {V3_CHOOSE_SCREEN.signin}
            <ArrowRight />
          </span>
        </div>
        <div className="v3-portal__body">{children}</div>
      </div>
    </div>
  );
}
