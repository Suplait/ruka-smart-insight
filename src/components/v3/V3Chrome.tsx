import { ArrowRight, ArrowUpRight, ChevronDown, Instagram, Linkedin } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { V3Cta, V3ResumeLink, V3TalkLink } from "@/components/v3/ui/V3Button";
import { useV3Journey } from "@/components/v3/ui/V3Journey";
import { V3Logo } from "@/components/v3/ui/V3Logo";
import {
  aboutLink,
  blogLink,
  companyLinks,
  exploreLinks,
  industryLinks,
  meetingLink,
  oneLinks,
  pricingLink,
  productLinks,
  resourceLinks,
  rukaOneLink,
  siteAddresses,
  siteTagline,
  socialLinks,
  type SiteLink,
} from "@/content/siteNavigation";
import { V3_OBJECTIVES, V3_OFFER } from "@/content/v3/portal";
import { cn } from "@/lib/utils";
import "@/styles/v3/chrome.css";

const SubdomainModal = lazy(() => import("@/components/SubdomainModal"));

/** «En esta página»: the anchors the «Producto» panel and the phone menu offer, in the order of the site's spec. */
export type V3PageLink = { id: string; label: string };

const PAGE_LINKS: readonly V3PageLink[] = [
  { id: "tareas", label: "Qué resuelve" },
  { id: "como-empiezas", label: "Cómo empiezas" },
  { id: "seguridad", label: "Seguridad" },
  { id: "preguntas", label: "Preguntas" },
];

/** Sections whose presence on screen the chrome follows, in the order of the page. */
const TRACKED_SECTIONS = ["tareas", "precios", "seguridad", "como-empiezas", "preguntas"] as const;

const PRICING_ID = "precios";
const RESUME = "Entrar a Ruka";
const HOME_LABEL = "Ir al inicio de Ruka";
const hasObserver = () => typeof window !== "undefined" && typeof window.IntersectionObserver === "function";

/** Widths where the phone menu and the fixed bar replace the desktop navigation. */
const PHONE = "(max-width: 1023.98px)";

/** Mouse must rest this long on a trigger before its panel opens, and leave this long before it closes. */
const HOVER_OPEN_MS = 90;
const HOVER_CLOSE_MS = 180;

/**
 * Which tracked section crosses the middle of the screen. One IntersectionObserver for the whole chrome: the header
 * (current link) and the fixed bar (its label) read the same value. It starts with the first reader and stops with the last.
 */
const sectionStore = (() => {
  let current = "";
  let observer: IntersectionObserver | null = null;
  const listeners = new Set<() => void>();

  const start = () => {
    if (!hasObserver()) return;
    const sections = TRACKED_SECTIONS.map((id) => document.getElementById(id)).filter((node): node is HTMLElement => node !== null);
    const seen = new Map<string, boolean>();
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => seen.set(entry.target.id, entry.isIntersecting));
        const next = sections.find((section) => seen.get(section.id))?.id ?? "";
        if (next === current) return;
        current = next;
        listeners.forEach((listener) => listener());
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => observer?.observe(section));
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (listeners.size === 1) start();
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        observer?.disconnect();
        observer = null;
        current = "";
      };
    },
    get: () => current,
  };
})();

const noSection = () => "";

/** Id of the tracked section that crosses the middle of the screen, or "" above and below them. */
function useCurrentSection(): string {
  return useSyncExternalStore(sectionStore.subscribe, sectionStore.get, noSection);
}

const isPlainClick = (event: ReactMouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/**
 * Links of the site that point at the landing itself («/» and «/#precios») keep their real href, and while
 * the landing is the page on screen they scroll instead of loading it again.
 */
function useLandingJumps() {
  const location = useLocation();
  const navigate = useNavigate();

  const toTop = useCallback(
    (event: ReactMouseEvent<HTMLAnchorElement>) => {
      if (!isPlainClick(event) || !document.getElementById("hero")) return;
      event.preventDefault();
      if (location.hash) navigate({ hash: "" }, { replace: true });
      window.scrollTo({ top: 0 });
    },
    [location.hash, navigate],
  );

  const toSection = useCallback(
    (event: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("/#") || !isPlainClick(event)) return;
      const id = href.slice(2);
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      navigate({ hash: `#${id}` }, { replace: location.hash === `#${id}` });
      window.requestAnimationFrame(() => target.scrollIntoView());
    },
    [location.hash, navigate],
  );

  return { toTop, toSection };
}

type SiteNavLinkProps = {
  link: SiteLink;
  className?: string;
  current?: boolean;
  ariaLabel?: string;
  onNavigate?: () => void;
  children?: React.ReactNode;
};

/** A route of the site, with the router's own link like the classic Navbar and Footer. */
function SiteNavLink({ link, className, current, ariaLabel, onNavigate, children }: SiteNavLinkProps) {
  const { toSection } = useLandingJumps();
  return (
    <Link
      to={link.href}
      reloadDocument={link.outside}
      className={className}
      aria-label={ariaLabel}
      aria-current={current ? "location" : undefined}
      onClick={(event) => {
        toSection(event, link.href);
        onNavigate?.();
      }}
    >
      {children ?? link.label}
    </Link>
  );
}

type PanelName = "" | "product" | "industries";

/** An action of the page's own in place of «Empezar gratis»: a partner or a visitor of a case asks for a talk, not an account. */
export type V3PageAction = { label: string; to: string; onClick?: () => void };

function PageAction({ action, className, onNavigate }: { action: V3PageAction; className?: string; onNavigate?: () => void }) {
  return (
    <Link
      to={action.to}
      className={cn("v3-btn", className)}
      onClick={(click) => {
        if (action.onClick) {
          click.preventDefault();
          action.onClick();
        }
        onNavigate?.();
      }}
    >
      {action.label}
      <ArrowRight aria-hidden="true" className="v3-btn__icon" strokeWidth={2.25} />
    </Link>
  );
}

/** The site header. `pageLinks` are the anchors of «En esta página»; each page of the site passes its own. */
export function V3Header({ pageLinks = PAGE_LINKS, action }: { pageLinks?: readonly V3PageLink[]; action?: V3PageAction } = {}) {
  const uid = useId();
  const ids = { product: `${uid}-product`, industries: `${uid}-industries`, menu: `${uid}-menu` };
  const [scrolled, setScrolled] = useState(false);
  const [panel, setPanel] = useState<PanelName>("");
  const [menuOpen, setMenuOpen] = useState(false);
  const current = useCurrentSection();
  const { toTop } = useLandingJumps();
  const headerRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<number>();
  const hoverOpenedAt = useRef(0);

  const clearHover = () => window.clearTimeout(hoverTimer.current);
  const closePanel = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    setPanel("");
  }, []);
  const closeAll = useCallback(() => {
    closePanel();
    setMenuOpen(false);
  }, [closePanel]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // The header gains its ground once the top of the page has left the screen. A sentinel, not a scroll listener.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasObserver()) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Desktop panels: Escape closes and returns the focus to its trigger; a press or a focus outside closes.
  useEffect(() => {
    if (!panel) return;
    const inside = (target: EventTarget | null) => target instanceof Node && Boolean(navListRef.current?.contains(target));
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      closePanel();
      navListRef.current?.querySelector<HTMLElement>(`[data-v3-trigger="${panel}"]`)?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!inside(event.target)) closePanel();
    };
    const onFocus = (event: FocusEvent) => {
      if (!inside(event.target)) closePanel();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [panel, closePanel]);

  // Phone menu: the page behind stays still, Escape closes and returns the focus, Tab stays inside the header.
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const stops = Array.from(headerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []).filter(
        (node) => node.getClientRects().length > 0,
      );
      if (stops.length === 0) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const wide = typeof window.matchMedia === "function" ? window.matchMedia(PHONE) : null;
    const onWidth = () => {
      if (wide && !wide.matches) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    wide?.addEventListener?.("change", onWidth);
    return () => {
      root.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      wide?.removeEventListener?.("change", onWidth);
    };
  }, [menuOpen]);

  const triggerProps = (name: Exclude<PanelName, "">) => ({
    type: "button" as const,
    className: "v3-nav__trigger",
    "data-v3-trigger": name,
    "aria-expanded": panel === name,
    "aria-controls": ids[name],
    onClick: () => {
      clearHover();
      // A click that lands right after the hover opened the panel confirms it instead of closing it.
      const justHovered = panel === name && performance.now() - hoverOpenedAt.current < 400;
      setPanel(panel === name && !justHovered ? "" : name);
    },
    onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      setPanel(name);
      const first = () => document.getElementById(ids[name])?.querySelector<HTMLElement>("a[href]")?.focus();
      window.requestAnimationFrame(() => window.requestAnimationFrame(first));
    },
  });

  // Hover with intent, for a mouse only: touch and pen open with the press.
  const hoverProps = (name: Exclude<PanelName, "">) => ({
    onPointerEnter: (event: ReactPointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clearHover();
      if (panel === name) return;
      hoverTimer.current = window.setTimeout(
        () => {
          hoverOpenedAt.current = performance.now();
          setPanel(name);
        },
        panel ? 0 : HOVER_OPEN_MS,
      );
    },
    onPointerLeave: (event: ReactPointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clearHover();
      hoverTimer.current = window.setTimeout(() => setPanel(""), HOVER_CLOSE_MS);
    },
  });

  const state = (open: boolean) => (open ? "open" : "closed");

  return (
    <>
      <span ref={sentinelRef} aria-hidden="true" className="v3-header-sentinel" />
      <header ref={headerRef} className="v3-header" data-scrolled={scrolled} data-menu={state(menuOpen)} data-panel={panel || undefined}>
        <nav aria-label="Navegación principal" className="v3-header__nav">
          <div className="v3-container v3-header__bar">
            <Link to="/" className="v3-header__logo" aria-label={HOME_LABEL} onClick={(event) => { toTop(event); closeAll(); }}>
              <V3Logo height={24} />
            </Link>

            <ul ref={navListRef} className="v3-nav">
              <li className="v3-nav__item v3-nav__item--wide" {...hoverProps("product")}>
                <button {...triggerProps("product")}>
                  Producto
                  <ChevronDown aria-hidden="true" className="v3-nav__chevron" />
                </button>
                <div id={ids.product} className="v3-panel v3-panel--product" data-state={state(panel === "product")}>
                  <div className="v3-panel__sheet">
                    <div className="v3-panel__zone">
                      <p className="v3-panel__label">Plataforma</p>
                      <ul className="v3-panel__products">
                        {productLinks.map((link) => (
                          <li key={link.href}>
                            <SiteNavLink link={link} className="v3-panel__link" onNavigate={closePanel}>
                              <span>{link.label}</span>
                              <ArrowRight aria-hidden="true" className="v3-panel__arrow" />
                            </SiteNavLink>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <SiteNavLink link={rukaOneLink} className="v3-panel__one" onNavigate={closePanel}>
                      <span className="v3-panel__one-name">
                        {rukaOneLink.label}
                        <ArrowUpRight aria-hidden="true" />
                      </span>
                      <span className="v3-panel__one-text">{rukaOneLink.description}</span>
                    </SiteNavLink>

                    {pageLinks.length > 0 && (
                      <div className="v3-panel__zone v3-panel__zone--page">
                        <p className="v3-panel__label">En esta página</p>
                        <ul className="v3-panel__anchors">
                          {pageLinks.map((item) => (
                            <li key={item.id}>
                              <a href={`#${item.id}`} className="v3-panel__anchor" aria-current={current === item.id ? "location" : undefined} onClick={closePanel}>
                                {item.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <p className="v3-panel__foot">
                      ¿Prefieres hablar?{" "}
                      <SiteNavLink link={meetingLink} className="v3-panel__meet" onNavigate={closePanel}>
                        {meetingLink.label}
                        <ArrowRight aria-hidden="true" />
                      </SiteNavLink>
                    </p>
                  </div>
                </div>
              </li>

              <li className="v3-nav__item">
                <SiteNavLink link={pricingLink} className="v3-nav__link" current={current === PRICING_ID} onNavigate={closePanel} />
              </li>

              <li className="v3-nav__item v3-nav__item--anchor" {...hoverProps("industries")}>
                <button {...triggerProps("industries")}>
                  Industrias
                  <ChevronDown aria-hidden="true" className="v3-nav__chevron" />
                </button>
                <div id={ids.industries} className="v3-panel v3-panel--industries" data-state={state(panel === "industries")}>
                  <ul className="v3-panel__sheet v3-panel__industries">
                    {industryLinks.map((link) => (
                      <li key={link.href}>
                        <SiteNavLink link={link} className="v3-panel__link" onNavigate={closePanel}>
                          <span>{link.label}</span>
                          <ArrowRight aria-hidden="true" className="v3-panel__arrow" />
                        </SiteNavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>

              <li className="v3-nav__item">
                <SiteNavLink link={blogLink} className="v3-nav__link" onNavigate={closePanel} />
              </li>
              <li className="v3-nav__item">
                <SiteNavLink link={aboutLink} className="v3-nav__link" onNavigate={closePanel} />
              </li>
            </ul>

            <div className="v3-header__actions">
              <V3ResumeLink location="header" variant="plain" className="v3-header__resume">
                {RESUME}
              </V3ResumeLink>
              {action ? (
                <PageAction action={action} className="v3-btn--sm v3-header__cta" onNavigate={closePanel} />
              ) : (
                <V3Cta location="header" size="sm" objective="active" inline={false} className="v3-header__cta" />
              )}
            </div>

            <div className="v3-header__mobile">
              <V3ResumeLink location="header_mobile" variant="plain" className="v3-header__resume">
                Entrar
              </V3ResumeLink>
              <button
                ref={menuButtonRef}
                type="button"
                className="v3-header__menu-btn"
                aria-expanded={menuOpen}
                aria-controls={ids.menu}
                aria-label={menuOpen ? "Cerrar el menú" : "Abrir el menú"}
                onClick={() => setMenuOpen((value) => !value)}
              >
                <span aria-hidden="true" className="v3-header__burger" />
              </button>
            </div>
          </div>

          <div id={ids.menu} className="v3-menu" data-state={state(menuOpen)}>
            <div className="v3-menu__scroll">
              <div className="v3-container v3-menu__body">
                <div className="v3-menu__group">
                  <p className="v3-menu__label">Producto</p>
                  <ul className="v3-menu__list">
                    {productLinks.map((link) => (
                      <li key={link.href}>
                        <SiteNavLink link={link} className="v3-menu__link" onNavigate={closeAll} />
                      </li>
                    ))}
                    <li>
                      <SiteNavLink link={rukaOneLink} className="v3-menu__link v3-menu__link--one" onNavigate={closeAll}>
                        <span>{rukaOneLink.label}</span>
                        <span className="v3-menu__hint">{rukaOneLink.description}</span>
                      </SiteNavLink>
                    </li>
                  </ul>
                </div>

                <div className="v3-menu__group">
                  <p className="v3-menu__label">Industrias</p>
                  <ul className="v3-menu__row">
                    {industryLinks.map((link) => (
                      <li key={link.href}>
                        <SiteNavLink link={link} className="v3-menu__link" onNavigate={closeAll} />
                      </li>
                    ))}
                  </ul>
                </div>

                <ul className="v3-menu__row v3-menu__row--main">
                  {[pricingLink, blogLink, aboutLink].map((link) => (
                    <li key={link.href}>
                      <SiteNavLink link={link} className="v3-menu__link" onNavigate={closeAll} />
                    </li>
                  ))}
                </ul>

                {pageLinks.length > 0 && (
                  <div className="v3-menu__group">
                    <p className="v3-menu__label">En esta página</p>
                    <ul className="v3-menu__pairs">
                      {pageLinks.map((item) => (
                        <li key={item.id}>
                          <a href={`#${item.id}`} className="v3-menu__link" onClick={closeAll}>
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="v3-menu__talk">
                  ¿Prefieres hablar?{" "}
                  <SiteNavLink link={meetingLink} className="v3-menu__meet" onNavigate={closeAll} />
                </p>
              </div>
            </div>

            <div className="v3-container v3-menu__foot">
              <V3ResumeLink location="menu_mobile" variant="ghost" className="v3-btn--block v3-menu__resume">
                {RESUME}
              </V3ResumeLink>
              {action ? (
                <PageAction action={action} className="v3-btn--block" onNavigate={closeAll} />
              ) : (
                <V3Cta location="menu_mobile" objective="active" block inline={false} />
              )}
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}

/**
 * Phones and tablets: the one persistent action. It hides while any in-flow action (`[data-v3-cta]`) is on
 * screen, with a single IntersectionObserver that exists only at the widths where the bar does. Its label names
 * the task the visitor is looking at once the tasks section crosses the middle of the screen.
 */
export function V3StickyAction() {
  const { objective } = useV3Journey();
  const [visible, setVisible] = useState(false);
  const onTasks = useCurrentSection() === "tareas";

  useEffect(() => {
    if (!hasObserver()) return;
    const phone = typeof window.matchMedia === "function" ? window.matchMedia(PHONE) : null;

    const watchActions = () => {
      const inView = new Set<Element>();
      const sync = () => {
        inView.forEach((node) => {
          if (!node.isConnected) inView.delete(node);
        });
        setVisible(inView.size === 0);
      };
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inView.add(entry.target);
          else inView.delete(entry.target);
        }
        sync();
      });
      const main = document.getElementById("v3-main");
      main?.querySelectorAll("[data-v3-cta]").forEach((node) => observer.observe(node));
      // The footer closes with an action of its own: the bar steps aside for it too.
      document.querySelectorAll(".v3-footer [data-v3-cta]").forEach((node) => observer.observe(node));

      // Sections mount and replace their actions as the visitor uses them: follow only what was added or removed.
      const mutations =
        main && typeof MutationObserver === "function"
          ? new MutationObserver((records) => {
              let removed = false;
              for (const record of records) {
                removed ||= record.removedNodes.length > 0;
                record.addedNodes.forEach((added) => {
                  if (!(added instanceof Element)) return;
                  if (added.matches("[data-v3-cta]")) observer.observe(added);
                  added.querySelectorAll("[data-v3-cta]").forEach((node) => observer.observe(node));
                });
              }
              if (removed) sync();
            })
          : null;
      if (main) mutations?.observe(main, { childList: true, subtree: true });

      return () => {
        observer.disconnect();
        mutations?.disconnect();
      };
    };

    let stop: (() => void) | null = null;
    const apply = () => {
      stop?.();
      stop = null;
      if (phone && !phone.matches) setVisible(false);
      else stop = watchActions();
    };
    apply();
    phone?.addEventListener?.("change", apply);
    return () => {
      phone?.removeEventListener?.("change", apply);
      stop?.();
    };
  }, []);

  return (
    <div role="region" aria-label="Acción principal" aria-hidden={!visible} className={cn("v3-sticky", visible && "is-visible")}>
      <p className="v3-sticky__text">
        {onTasks ? (
          <>
            Sigues con <strong>«{V3_OBJECTIVES[objective].short}»</strong>
          </>
        ) : (
          V3_OFFER
        )}
      </p>
      <V3Cta location="sticky_mobile" size="sm" objective="active" inline={false} className="v3-btn--touch" />
    </div>
  );
}

/** The mark of X; lucide only ships the bird it replaced. */
function XMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" focusable="false" {...props}>
      <path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
    </svg>
  );
}

const SOCIAL_ICONS = { linkedin: Linkedin, instagram: Instagram, x: XMark } as const;

function FooterColumn({ title, links, wide = false }: { title: string; links: readonly SiteLink[]; wide?: boolean }) {
  return (
    <nav aria-label={title} className={cn("v3-footer__col", wide && "v3-footer__col--wide")}>
      <p className="v3-footer__title">{title}</p>
      <ul className="v3-footer__list">
        {links.map((link) => (
          <li key={link.href}>
            <SiteNavLink
              link={link}
              className="v3-footer__link"
              ariaLabel={link.href === "/one/contacto" ? "Conversemos sobre Ruka One" : undefined}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function V3Footer() {
  const [subdomainOpen, setSubdomainOpen] = useState(false);
  const { toTop } = useLandingJumps();

  return (
    <footer className="v3-footer">
      <div className="v3-container">
        <div className="v3-footer__top">
          <div className="v3-footer__brand">
            <Link to="/" className="v3-footer__logo" aria-label={HOME_LABEL} onClick={toTop}>
              <V3Logo height={28} />
            </Link>
            <p className="v3-footer__tagline">{siteTagline}</p>
            <ul className="v3-footer__social">
              {socialLinks.map(({ network, label, href }) => {
                const Icon = SOCIAL_ICONS[network];
                return (
                  <li key={network}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} de Ruka`} className="v3-footer__social-link">
                      <Icon aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav aria-label="Empezar" className="v3-footer__start">
            <p className="v3-footer__title">Empezar</p>
            <div className="v3-footer__start-action">
              <V3Cta location="footer" />
              <p className="v3-footer__offer">{V3_OFFER}</p>
            </div>
            <ul className="v3-footer__start-links">
              <li>
                <V3ResumeLink location="footer" variant="plain" className="v3-footer__link">
                  {RESUME}
                </V3ResumeLink>
              </li>
              <li>
                <V3TalkLink location="footer" variant="plain" className="v3-footer__link">
                  Hablar con ventas
                </V3TalkLink>
              </li>
              <li>
                <SiteNavLink link={meetingLink} className="v3-footer__link" />
              </li>
              <li>
                <button type="button" className="v3-footer__link v3-footer__link--button" aria-haspopup="dialog" onClick={() => setSubdomainOpen(true)}>
                  Clientes con subdominio
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <div className="v3-footer__cols">
          <FooterColumn title="Producto" links={productLinks} />
          <FooterColumn title="Explorar" links={[...exploreLinks, ...resourceLinks]} />
          <FooterColumn title="Ruka One" links={oneLinks} />
          <FooterColumn title="Compañía" links={companyLinks} />
        </div>

        <div className="v3-footer__legal">
          <p>© {new Date().getFullYear()} Ruka.ai. Todos los derechos reservados.</p>
          <p>Un servicio de Suplait SpA</p>
          {siteAddresses.map((address) => (
            <p key={address}>{address}</p>
          ))}
        </div>
      </div>

      {subdomainOpen ? (
        <Suspense fallback={null}>
          <SubdomainModal isOpen onClose={() => setSubdomainOpen(false)} />
        </Suspense>
      ) : null}
    </footer>
  );
}
