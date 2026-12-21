/* eslint-disable react-refresh/only-export-components */
import type { CSSProperties, ReactNode } from "react";
import type { V3PlatformScenes } from "@/content/v3/platform";
import { cn } from "@/lib/utils";

/** Typed custom properties: `--d` orders a sheet's entrance, `--r` a row inside it. */
export const vars = (values: Record<`--${string}`, number>) => values as CSSProperties;

/* ------------------------------------------------------------------ Atoms of the sheets */

type SheetProps = { name: string; order?: number; mirror?: boolean; className?: string; children: ReactNode };

/** A sheet of paper with thickness, floating on the stage. `name` places it (`.v3-plat-sheet--<name>`). */
export function Sheet({ name, order = 0, mirror = false, className, children }: SheetProps) {
  return (
    <div className={cn("v3-plat-sheet", `v3-plat-sheet--${name}`, className)} style={vars({ "--d": order })}>
      {mirror ? <span className="v3-plat-sheet__mirror" /> : null}
      <div className="v3-plat-sheet__paper">{children}</div>
    </div>
  );
}

export function Chip({ tone = "neutral", children }: { tone?: "neutral" | "ok" | "warn" | "danger" | "primary"; children: ReactNode }) {
  return <span className={cn("v3-plat-chip", tone !== "neutral" && `v3-plat-chip--${tone}`)}>{children}</span>;
}

export function Head({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <div className="v3-plat-head">
      <p className="v3-plat-title">{title}</p>
      {sub ? <p className="v3-plat-sub">{sub}</p> : null}
    </div>
  );
}

/** Catmull-Rom through the points, as cubic Béziers: the smooth line of the app's charts. */
export function smooth(points: readonly (readonly [number, number])[]): string {
  return points.reduce((path, [x, y], index) => {
    if (index === 0) return `M${x} ${y}`;
    const [x0, y0] = points[index - 2] ?? points[index - 1];
    const [x1, y1] = points[index - 1];
    const [x3, y3] = points[index + 1] ?? [x, y];
    const c1 = [x1 + (x - x0) / 6, y1 + (y - y0) / 6];
    const c2 = [x - (x3 - x1) / 6, y - (y3 - y1) / 6];
    return `${path} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${x} ${y}`;
  }, "");
}

export const series = (values: readonly number[]) => values.map((y, index) => [index * 40, y] as const);
export const SALES_LINE = smooth(series([40, 35, 41, 31, 34, 26, 30, 22, 25]));
export const PURCHASES_LINE = smooth(series([68, 63, 66, 60, 64, 57, 61, 55, 58]));
export const area = (line: string) => `${line} L320 100 L0 100 Z`;

/* ------------------------------------------------------------------ The five scenes */


/** Props of every module scene: the example data of the selected industry. */
export type SceneProps = { data: V3PlatformScenes };
