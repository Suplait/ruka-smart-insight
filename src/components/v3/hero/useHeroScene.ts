import { useEffect, type RefObject } from "react";
import type { LightState } from "./light";

/** Posición (en fracción del viewport, relativa al reposo), escala y giro de la cámara. */
type Pose = { x: number; y: number; s: number; rx: number; ry: number; rz: number };

const STEPS = 6;
/** Tramo del carril en que el hero sigue siendo hero, y cola final antes de soltar la escena. */
const HEAD = 0.07;
const TAIL = 0.03;
const SEGMENT = (1 - HEAD - TAIL) / STEPS;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** La cámara orbita: cada pose deja al frente la capa del agente que trabaja. */
function poses(rest: Pose, phone: boolean): Pose[] {
  if (phone) {
    return [
      rest,
      { x: 0, y: -0.215, s: 1, rx: 9, ry: -9, rz: 0 },
      { x: 0, y: -0.215, s: 1, rx: 18, ry: -18, rz: 1.5 },
      { x: 0.02, y: -0.2, s: 1, rx: 18, ry: -16, rz: 1 },
      { x: 0.02, y: -0.34, s: 1, rx: 16, ry: -14, rz: 1 },
      { x: 0, y: -0.23, s: 0.94, rx: 14, ry: 10, rz: -1.5 },
      { x: 0, y: -0.15, s: 0.9, rx: 8, ry: -6, rz: 0 },
    ];
  }
  return [
    rest,
    { x: -0.01, y: 0.02, s: 1.04, rx: 4, ry: -9, rz: 0 },
    { x: 0, y: 0, s: 1.04, rx: 10, ry: -20, rz: 1.5 },
    { x: -0.04, y: 0.03, s: 1.05, rx: 11, ry: -22, rz: 2 },
    { x: -0.06, y: 0.0, s: 1, rx: 11, ry: -16, rz: 1 },
    { x: 0.03, y: 0, s: 1.04, rx: 9, ry: 11, rz: -1.5 },
    { x: -0.02, y: 0, s: 1, rx: 5, ry: -8, rz: 0 },
  ];
}

/** Pose continua para un avance p del carril: mesetas en cada agente y tránsitos suaves entre ellas. */
function poseAt(list: Pose[], p: number): Pose {
  const f = (p - HEAD) / SEGMENT; // 0 al empezar el agente 1
  const k = clamp(Math.floor(f + 0.5), 0, STEPS); // frontera más cercana
  const from = list[clamp(k, 0, STEPS)];
  const to = list[clamp(k + 1, 0, STEPS)];
  // El tránsito k→k+1 ocurre alrededor de la frontera f = k, en una ventana de ±0.32 de tramo.
  const t = smooth(clamp((f - k + 0.32) / 0.64, 0, 1));
  return {
    x: mix(from.x, to.x, t),
    y: mix(from.y, to.y, t),
    s: mix(from.s, to.s, t),
    rx: mix(from.rx, to.rx, t),
    ry: mix(from.ry, to.ry, t),
    rz: mix(from.rz, to.rz, t),
  };
}

const stepAt = (p: number) => (p < HEAD ? 0 : clamp(Math.floor((p - HEAD) / SEGMENT) + 1, 1, STEPS));

/**
 * Dirige la escena: resorte del puntero, cámara ligada al scroll y carga diferida de la luz.
 * Sin JS, o con movimiento reducido, la página muestra el cuadro de reposo que define el CSS.
 */
export function useHeroScene(rootRef: RefObject<HTMLElement>) {
  useEffect(() => {
    const root = rootRef.current;
    const stage = root?.querySelector<HTMLElement>(".v3h-stage");
    const backdrop = root?.querySelector<HTMLElement>(".v3h-bg");
    if (!root || !stage || !backdrop) return;
    // Sin matchMedia (entornos mínimos) queda el cuadro de reposo que ya pintó el servidor.
    if (typeof window.matchMedia !== "function") return;
    // El lienzo de la luz nace aquí, tras montar: el HTML de servidor lleva solo el haz en CSS.
    const canvas = document.createElement("canvas");
    canvas.className = "v3h-gl";
    backdrop.insertBefore(canvas, backdrop.querySelector(".v3h-grain"));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const phoneQuery = window.matchMedia("(max-width: 860px)");

    const light: LightState = { fx: 0, fy: 0, on: reduce ? 1 : 0 };
    let origin = { x: 0, y: 0 };
    let rest: Pose = { x: 0, y: 0, s: 1, rx: 9, ry: -27, rz: 2 };
    let list = poses(rest, phoneQuery.matches);
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    /** Lee del CSS la pose de reposo y dónde queda el objeto, para que JS y CSS no se contradigan. */
    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const style = getComputedStyle(root);
      const read = (name: string, fallback: number) => {
        const value = parseFloat(style.getPropertyValue(name));
        return Number.isFinite(value) ? value : fallback;
      };
      rest = { x: 0, y: read("--rest-y", 0) / vh, s: 1, rx: read("--rx", 9), ry: read("--ry", -27), rz: read("--rz", 2) };
      list = poses(rest, phoneQuery.matches);
      origin = { x: stage.offsetLeft, y: stage.offsetTop };
      light.fx = origin.x;
      light.fy = origin.y;
    };
    measure();

    // La luz se carga después del primer pintado; si no hay WebGL queda el haz en CSS.
    let stopLight: (() => void) | null = null;
    let cancelled = false;
    const loadLight = () => {
      import("./light")
        .then(({ startLight }) => {
          if (!cancelled) stopLight = startLight(canvas, () => light, reduce);
        })
        .catch(() => undefined);
    };
    const idle = window.setTimeout(loadLight, 260);

    if (reduce) {
      root.classList.add("is-settled");
      const onResize = () => measure();
      window.addEventListener("resize", onResize);
      return () => {
        cancelled = true;
        window.clearTimeout(idle);
        window.removeEventListener("resize", onResize);
        stopLight?.();
        canvas.remove();
      };
    }

    root.classList.add("is-live");
    // Fuera de vista, las animaciones CSS en bucle (flotación, brillo) se detienen.
    const away =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) => root.classList.toggle("is-away", !entry.isIntersecting))
        : null;
    away?.observe(root);
    const born = performance.now();
    const cur: Pose = { ...rest };
    let target: Pose = { ...rest };
    let step = 0;
    const tilt = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let raf = 0;
    let last = born;

    const settle = () => root.classList.add("is-settled");
    const settleTimer = window.setTimeout(settle, 3700);

    const readScroll = () => {
      const rect = root.getBoundingClientRect();
      const track = rect.height - vh;
      const p = track > 0 ? clamp(-rect.top / track, 0, 1) : 0;
      target = poseAt(list, p);
      const next = stepAt(p);
      if (next !== step) {
        step = next;
        root.dataset.step = String(step);
        root.classList.toggle("is-scrolling", step > 0);
        settle();
      }
    };

    const write = () => {
      const s = stage.style;
      s.setProperty("--cx", `${(cur.x * vw).toFixed(2)}px`);
      s.setProperty("--cy", `${(cur.y * vh).toFixed(2)}px`);
      s.setProperty("--cs", cur.s.toFixed(4));
      s.setProperty("--crx", `${cur.rx.toFixed(3)}deg`);
      s.setProperty("--cry", `${cur.ry.toFixed(3)}deg`);
      s.setProperty("--crz", `${cur.rz.toFixed(3)}deg`);
      s.setProperty("--px", `${tilt.x.toFixed(3)}deg`);
      s.setProperty("--py", `${tilt.y.toFixed(3)}deg`);
      light.fx = origin.x + cur.x * vw;
      light.fy = origin.y + cur.y * vh;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Cámara: persigue la pose del scroll con un amortiguado exponencial (sin saltos al soltar la rueda).
      const k = 1 - Math.exp(-dt * 9);
      let moving = false;
      (Object.keys(cur) as (keyof Pose)[]).forEach((key) => {
        const delta = target[key] - cur[key];
        if (Math.abs(delta) > 0.0004) {
          cur[key] += delta * k;
          moving = true;
        } else {
          cur[key] = target[key];
        }
      });

      // Puntero: resorte apenas subamortiguado.
      const ax = (tilt.tx - tilt.x) * 110 - tilt.vx * 15;
      const ay = (tilt.ty - tilt.y) * 110 - tilt.vy * 15;
      tilt.vx += ax * dt;
      tilt.vy += ay * dt;
      tilt.x += tilt.vx * dt;
      tilt.y += tilt.vy * dt;
      const springing = Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) + Math.abs(tilt.vx) + Math.abs(tilt.vy) > 0.004;

      // El haz se enciende durante la entrada.
      const glow = smooth(clamp((now - born) / 1500, 0, 1));
      const lighting = glow < 1;
      light.on = glow * (step >= 5 ? 0.8 : 1);

      write();
      if (moving || springing || lighting) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onScroll = () => {
      readScroll();
      kick();
    };
    const onResize = () => {
      measure();
      readScroll();
      kick();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const nx = clamp((event.clientX / vw) * 2 - 1, -1, 1);
      const ny = clamp((event.clientY / vh) * 2 - 1, -1, 1);
      tilt.ty = nx * 7;
      tilt.tx = -ny * 5;
      kick();
    };
    const onLeave = () => {
      tilt.tx = 0;
      tilt.ty = 0;
      kick();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (finePointer) {
      root.addEventListener("pointermove", onPointer, { passive: true });
      root.addEventListener("pointerleave", onLeave);
    }
    readScroll();
    Object.assign(cur, target);
    write();
    kick();

    return () => {
      cancelled = true;
      window.clearTimeout(idle);
      window.clearTimeout(settleTimer);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      root.removeEventListener("pointermove", onPointer);
      root.removeEventListener("pointerleave", onLeave);
      stopLight?.();
      canvas.remove();
      away?.disconnect();
      root.classList.remove("is-live", "is-settled", "is-scrolling", "is-away");
      root.dataset.step = "0";
    };
  }, [rootRef]);
}
