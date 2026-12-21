import { ArrowRight, ArrowUpRight, Boxes, Braces, Calculator, Check, FileText, Landmark, PackageCheck, Tag, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Link } from "react-router-dom";
import { V3Logo } from "@/components/v3/ui/V3Logo";
import { V3Section } from "@/components/v3/ui/V3Section";
import { useInViewOnce } from "@/components/v3/ui/v3Motion";
import { v3Integrations, type V3AgentId, type V3IntegrationGroup, type V3IntegrationMark, type V3IntegrationSystem } from "@/content/v3/integrations";
import { cn } from "@/lib/utils";
import { trackV3 } from "@/utils/v3Onboarding";
import "@/styles/v3/integrations.css";

type Side = "in" | "out";
type Active = { group: string; system?: string } | null;
/** One fibre per system: its brand hue at the tile end, Ruka blue at the core end. */
type Fibre = { id: string; group: string; side: Side; d: string; hue: string; x1: number; y1: number; x2: number; y2: number; delay: number };
type Geometry = { width: number; height: number; wide: boolean; fibres: Fibre[] };

/** The map reads left to right from this width on; below it, top to bottom along one ribbon of fibres. */
const WIDE = "(min-width: 1000px)";
/** Ruka blue, where every fibre ends. */
const CORE_HUE = "#8197ff";
/** One comet crosses a fibre every PERIOD seconds; fibres take turns, in and out alternating. */
const PERIOD = 11;

const AGENT_ICONS: Record<V3AgentId, LucideIcon> = {
  facturas: FileText,
  insumos: Boxes,
  precios: Tag,
  recepcion: PackageCheck,
  costos: Calculator,
  pagos: Landmark,
};

const MARK_ICONS: Record<"bank" | "api", LucideIcon> = { bank: Landmark, api: Braces };

const GROUPS: readonly V3IntegrationGroup[] = [...v3Integrations.inputs, ...v3Integrations.outputs];
const SYSTEMS = new Map<string, V3IntegrationSystem>(GROUPS.flatMap((group) => group.systems.map((system) => [system.id, system] as const)));

const pct = (value: number) => `${(value * 100).toFixed(3)}%`;

/** What sits on the tile. Image marks are cropped to their visible part and fitted inside the tile. */
function TileMark({ mark }: { mark: V3IntegrationMark }) {
  if (mark.kind === "ruka") return <V3Logo glyphOnly height={24} label="" className="v3-int-app__ruka" />;
  if (mark.kind === "icon") {
    const Icon = MARK_ICONS[mark.icon];
    return <Icon aria-hidden="true" strokeWidth={1.9} className="v3-int-app__icon" />;
  }
  if (mark.kind === "text") {
    return (
      <span aria-hidden="true" className="v3-int-app__mono">
        {mark.text}
        {mark.accent ? <span style={{ color: mark.accentColor }}>{mark.accent}</span> : null}
      </span>
    );
  }
  const [left, top, right, bottom] = mark.crop ?? [0, 0, 1, 1];
  const visibleW = (right - left) * mark.width;
  const visibleH = (bottom - top) * mark.height;
  const aspect = visibleW / visibleH;
  const w = aspect >= 1 ? mark.fit : mark.fit * aspect;
  const h = aspect >= 1 ? mark.fit / aspect : mark.fit;
  return (
    <span aria-hidden="true" className={cn("v3-int-app__art", mark.white && "is-white")} style={{ width: pct(w), height: pct(h) }}>
      <img
        src={mark.src}
        alt=""
        width={mark.width}
        height={mark.height}
        loading="lazy"
        decoding="async"
        style={{ width: pct(1 / (right - left)), height: pct(1 / (bottom - top)), left: pct(-left / (right - left)), top: pct(-top / (bottom - top)) }}
      />
    </span>
  );
}

type GroupProps = {
  group: V3IntegrationGroup;
  side: Side;
  order: number;
  active: Active;
  onSystem: (group: V3IntegrationGroup, system: V3IntegrationSystem) => void;
  onGroup: (group: V3IntegrationGroup) => void;
  onLeave: () => void;
};

/** One category: a small label over a row of app tiles in their brand colours. */
function SystemGroup({ group, side, order, active, onSystem, onGroup, onLeave }: GroupProps) {
  const titleId = `v3-int-${group.id}`;
  const noteId = `${titleId}-note`;
  const isOn = active?.group === group.id;

  return (
    <div
      data-int-group={group.id}
      data-int-side={side}
      data-count={group.systems.length}
      className={cn("v3-int-group", isOn && "is-on")}
      onMouseEnter={() => onGroup(group)}
      onMouseLeave={onLeave}
    >
      <h3 id={titleId} className="v3-int-group__title">
        {group.title}
      </h3>
      <p id={noteId} className="v3-int-vh">
        {group.note}
      </p>
      <ul aria-labelledby={titleId} className="v3-int-group__apps">
        {group.systems.map((system, index) => {
          const { tile } = system;
          const style = { "--v3-int-from": tile.from, "--v3-int-to": tile.to, "--v3-int-hue": tile.hue, "--v3-int-i": order + index } as CSSProperties;
          const shared = {
            "aria-describedby": system.says ? `v3-int-says-${system.id}` : noteId,
            className: cn("v3-int-app", system.to && "v3-int-app--link", active?.system === system.id && "is-on"),
            onMouseEnter: () => onSystem(group, system),
            onFocus: () => onSystem(group, system),
            onBlur: onLeave,
          };
          const content = (
            <>
              <span data-int-tile="" className={cn("v3-int-app__tile", tile.from === "#ffffff" && "is-light")}>
                <TileMark mark={tile.mark} />
                {system.to ? <ArrowUpRight aria-hidden="true" strokeWidth={2.4} className="v3-int-app__go" /> : null}
              </span>
              {system.caption ? <span className="v3-int-app__name">{system.caption}</span> : <span className="v3-int-vh">{system.name}</span>}
            </>
          );
          return (
            <li key={system.id} data-int-system={system.id} style={style}>
              {system.to ? (
                <Link to={system.to} {...shared}>
                  {content}
                </Link>
              ) : (
                <button type="button" {...shared} onClick={() => onSystem(group, system)}>
                  {content}
                </button>
              )}
              {system.says ? (
                <span id={`v3-int-says-${system.id}`} className="v3-int-vh">
                  {system.says}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Layout box of an element inside `root` (which must be positioned). Offsets ignore transforms, so a tile that is
 * still rising in its entrance is measured where it will rest.
 */
function boxIn(element: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = element;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: element.offsetWidth, h: element.offsetHeight };
}

const f = (value: number) => value.toFixed(1);

/** Turns of the comets: in and out alternate, and neighbours never fire one after the other. */
function schedule(ins: string[], outs: string[]) {
  const spread = (ids: string[]) => {
    const step = ids.length > 4 ? 3 : 1;
    const seen = new Set<number>();
    const order: string[] = [];
    for (let i = 0; order.length < ids.length; i = (i + step) % ids.length) {
      while (seen.has(i)) i = (i + 1) % ids.length;
      seen.add(i);
      order.push(ids[i]);
    }
    return order;
  };
  const a = spread(ins);
  const b = spread(outs);
  const turns: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i]) turns.push(a[i]);
    if (b[i]) turns.push(b[i]);
  }
  const slot = PERIOD / turns.length;
  return new Map(turns.map((id, index) => [id, index * slot]));
}

/**
 * Wide: from the inner edge of each group, a small bundle of fibres (one per tile) curves into the side of the core;
 * the order is kept from top to bottom, so no two fibres cross. Narrow: the fibres run as one ribbon down the middle,
 * behind the groups, into the top of the core and out of its bottom.
 */
function useFibres(mapRef: RefObject<HTMLDivElement>) {
  const [geometry, setGeometry] = useState<Geometry | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || typeof window.matchMedia !== "function") return;
    const wide = window.matchMedia(WIDE);
    let frame = 0;

    const measure = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const orb = map.querySelector<HTMLElement>(".v3-int__orb");
        if (!orb) return;
        const core = boxIn(orb, map);
        const r = core.w / 2;
        const cx = core.x + r;
        const cy = core.y + core.h / 2;
        const groups = [...map.querySelectorAll<HTMLElement>("[data-int-group]")].map((node) => {
          const tiles = [...node.querySelectorAll<HTMLElement>("[data-int-tile]")].map((tile) => boxIn(tile, map));
          const ids = [...node.querySelectorAll<HTMLElement>("[data-int-system]")].map((item) => item.dataset.intSystem ?? "");
          return { node, id: node.dataset.intGroup ?? "", side: (node.dataset.intSide === "out" ? "out" : "in") as Side, box: boxIn(node, map), tiles, ids };
        });
        const delays = schedule(
          groups.filter((group) => group.side === "in").flatMap((group) => group.ids),
          groups.filter((group) => group.side === "out").flatMap((group) => group.ids),
        );
        const fibres: Fibre[] = [];

        for (const side of ["in", "out"] as const) {
          const mine = groups.filter((group) => group.side === side);
          const total = mine.reduce((sum, group) => sum + group.ids.length, 0);
          let k = 0;
          for (const group of mine) {
            group.ids.forEach((id, index) => {
              const hue = SYSTEMS.get(id)?.tile.hue ?? CORE_HUE;
              const delay = delays.get(id) ?? 0;
              const offset = k - (total - 1) / 2;
              k += 1;
              if (wide.matches) {
                // Start: beside the innermost tile, at the middle of the tiles, fanned 3.5px apart.
                const tops = group.tiles.map((tile) => tile.y + tile.h / 2);
                const midY = (Math.min(...tops) + Math.max(...tops)) / 2;
                const edge = side === "in" ? Math.max(...group.tiles.map((tile) => tile.x + tile.w)) + 10 : Math.min(...group.tiles.map((tile) => tile.x)) - 10;
                const sy = midY + (index - (group.ids.length - 1) / 2) * 3.5;
                // End: on the rim of the core, spread over its side.
                const dy = offset * Math.min(5, (r * 1.15) / total);
                const ex = side === "in" ? cx - Math.sqrt(r * r - dy * dy) - 1 : cx + Math.sqrt(r * r - dy * dy) + 1;
                const ey = cy + dy;
                const pull = Math.abs(ex - edge) * 0.55;
                const d =
                  side === "in"
                    ? `M${f(edge)} ${f(sy)}C${f(edge + pull)} ${f(sy)} ${f(ex - pull)} ${f(ey)} ${f(ex)} ${f(ey)}`
                    : `M${f(ex)} ${f(ey)}C${f(ex + pull)} ${f(ey)} ${f(edge - pull)} ${f(sy)} ${f(edge)} ${f(sy)}`;
                fibres.push(
                  side === "in"
                    ? { id, group: group.id, side, d, hue, x1: edge, y1: sy, x2: ex, y2: ey, delay }
                    : { id, group: group.id, side, d, hue, x1: ex, y1: ey, x2: edge, y2: sy, delay },
                );
              } else {
                // One ribbon: each fibre leaves from under its group (or ends on top of it) and runs to the core.
                const x = cx + offset * 3.2;
                const rim = Math.sqrt(Math.max(r * r - (x - cx) * (x - cx), 0));
                const d =
                  side === "in"
                    ? `M${f(x)} ${f(group.box.y + group.box.h - 2)}V${f(cy - rim)}`
                    : `M${f(x)} ${f(cy + rim)}V${f(group.box.y + 2)}`;
                const [y1, y2] = side === "in" ? [group.box.y + group.box.h, cy - rim] : [cy + rim, group.box.y];
                fibres.push({ id, group: group.id, side, d, hue, x1: x, y1, x2: x, y2, delay });
              }
            });
          }
        }
        setGeometry({ width: map.offsetWidth, height: map.offsetHeight, wide: wide.matches, fibres });
      });
    };

    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(map);
    map.querySelectorAll("[data-int-group]").forEach((group) => observer?.observe(group));
    wide.addEventListener?.("change", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      wide.removeEventListener?.("change", measure);
    };
  }, [mapRef]);

  return geometry;
}

/** True while the element is on screen: comets only travel when someone can see them. */
function useOnScreen(ref: RefObject<HTMLElement>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window.IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "80px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}

/**
 * «Se conecta con lo que ya usas»: the apps you already use, as tiles in their own colours, wired by luminous fibres
 * into the Ruka core and out of it. Each fibre turns from its brand's hue into Ruka blue; a comet of light crosses
 * one fibre at a time. Every name is server-rendered text in real lists.
 */
export function V3Integrations() {
  const mapRef = useRef<HTMLDivElement>(null);
  const geometry = useFibres(mapRef);
  const seen = useInViewOnce(mapRef, { threshold: 0.2 });
  const running = useOnScreen(mapRef);
  const [active, setActive] = useState<Active>(null);
  const tracked = useRef(new Set<string>());

  const onSystem = useCallback((group: V3IntegrationGroup, system: V3IntegrationSystem) => {
    setActive({ group: group.id, system: system.id });
    if (tracked.current.has(system.id)) return;
    tracked.current.add(system.id);
    trackV3("v3_integration_focus", { system: system.id });
  }, []);
  const onGroup = useCallback((group: V3IntegrationGroup) => setActive((current) => (current?.group === group.id ? current : { group: group.id })), []);
  const onLeave = useCallback(() => setActive(null), []);
  const handlers = { active, onSystem, onGroup, onLeave };

  const lit = new Set<V3AgentId>(GROUPS.find((group) => group.id === active?.group)?.agents ?? []);
  let order = 0;
  const group = (item: V3IntegrationGroup, side: Side) => {
    const node = <SystemGroup key={item.id} group={item} side={side} order={order} {...handlers} />;
    order += item.systems.length;
    return node;
  };
  const inputs = v3Integrations.inputs.map((item) => group(item, "in"));
  const outputs = v3Integrations.outputs.map((item) => group(item, "out"));
  const fibreOn = (fibre: Fibre) => (active?.system ? fibre.id === active.system : fibre.group === active?.group);

  return (
    <V3Section
      id={v3Integrations.id}
      className="v3-int"
      title={v3Integrations.title}
      lead={v3Integrations.lead}
      aside={
        <Link to={v3Integrations.link.to} className="v3-int__more">
          {v3Integrations.link.label}
          <ArrowRight aria-hidden="true" strokeWidth={2} />
        </Link>
      }
    >
      <div data-v3-reveal="fade">
        <div
          ref={mapRef}
          className="v3-int__map"
          data-wide={geometry?.wide ? "" : undefined}
          data-seen={seen ? "" : undefined}
          data-run={running ? "" : undefined}
          data-active={active ? "" : undefined}
        >
          {geometry ? (
            <svg aria-hidden="true" focusable="false" className="v3-int__fibres" width={geometry.width} height={geometry.height} viewBox={`0 0 ${geometry.width} ${geometry.height}`}>
              <defs>
                <filter id="v3-int-bloom" filterUnits="userSpaceOnUse" x={0} y={0} width={geometry.width} height={geometry.height}>
                  <feGaussianBlur stdDeviation={geometry.wide ? 3.2 : 2.4} />
                </filter>
                {geometry.fibres.map((fibre) => {
                  const fromHue = fibre.side === "in" ? fibre.hue : CORE_HUE;
                  const toHue = fibre.side === "in" ? CORE_HUE : fibre.hue;
                  return (
                    <linearGradient key={fibre.id} id={`v3-int-g-${fibre.id}`} gradientUnits="userSpaceOnUse" x1={fibre.x1} y1={fibre.y1} x2={fibre.x2} y2={fibre.y2}>
                      <stop offset="0" stopColor={fromHue} />
                      <stop offset={fibre.side === "in" ? "0.35" : "0.65"} stopColor={fibre.side === "in" ? fromHue : toHue} stopOpacity="0.85" />
                      <stop offset="1" stopColor={toHue} />
                    </linearGradient>
                  );
                })}
              </defs>
              <g className="v3-int__bloom" filter="url(#v3-int-bloom)">
                {geometry.fibres.map((fibre) => (
                  <path key={fibre.id} d={fibre.d} stroke={`url(#v3-int-g-${fibre.id})`} pathLength={1} className={cn("v3-int__fibre", fibre.side === "out" && "is-out", fibreOn(fibre) && "is-on")} />
                ))}
              </g>
              <g>
                {geometry.fibres.map((fibre) => (
                  <path key={fibre.id} d={fibre.d} stroke={`url(#v3-int-g-${fibre.id})`} pathLength={1} className={cn("v3-int__fibre v3-int__fibre--core", fibre.side === "out" && "is-out", fibreOn(fibre) && "is-on")} />
                ))}
              </g>
              <g className="v3-int__comets" filter="url(#v3-int-bloom)">
                {geometry.fibres.map((fibre) => (
                  <path key={fibre.id} d={fibre.d} stroke={`url(#v3-int-g-${fibre.id})`} pathLength={1} className="v3-int__comet v3-int__comet--glow" style={{ animationDelay: `${fibre.delay.toFixed(2)}s` }} />
                ))}
              </g>
              <g className="v3-int__comets">
                {geometry.fibres.map((fibre) => (
                  <path key={fibre.id} d={fibre.d} pathLength={1} className="v3-int__comet" style={{ animationDelay: `${fibre.delay.toFixed(2)}s` }} />
                ))}
              </g>
            </svg>
          ) : null}

          <p className="v3-int__caption v3-int__caption--in">{v3Integrations.inputsLabel}</p>
          <div className="v3-int__side v3-int__side--in">{inputs}</div>

          <div className="v3-int__hub">
            <div aria-hidden="true" className="v3-int__core">
              <span className="v3-int__aura" />
              <span className="v3-int__sheen" />
              <span className="v3-int__orb">
                <V3Logo glyphOnly height={40} label="" className="v3-int__glyph" />
              </span>
            </div>
            <ul className="v3-int__agents" aria-label={v3Integrations.agentsLabel}>
              {v3Integrations.agents.map((agent) => {
                const Icon = AGENT_ICONS[agent.id];
                return (
                  <li key={agent.id} title={agent.label} className={cn("v3-int__agent", lit.has(agent.id) && "is-on")}>
                    <Icon aria-hidden="true" strokeWidth={1.8} />
                    <span className="v3-int-vh">{agent.label}</span>
                  </li>
                );
              })}
            </ul>
            <p aria-hidden="true" className="v3-int__agents-label">
              {v3Integrations.agentsLabel}
            </p>
          </div>

          <p className="v3-int__caption v3-int__caption--out">{v3Integrations.outputsLabel}</p>
          <div className="v3-int__side v3-int__side--out">{outputs}</div>
        </div>

        <ul className="v3-int__facts">
          {v3Integrations.facts.map((fact) => (
            <li key={fact}>
              <Check aria-hidden="true" strokeWidth={2.6} />
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </V3Section>
  );
}
