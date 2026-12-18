import { useId, useRef, type KeyboardEvent } from "react";

type V3TabsOptions = {
  /** Number of tabs. */
  count: number;
  /** Index of the selected tab. */
  selected: number;
  /** Called with the new index on click and on keyboard moves (selection follows focus). */
  onSelect: (index: number) => void;
  /** Reported as `aria-orientation`. Default "horizontal". */
  orientation?: "horizontal" | "vertical";
};

/**
 * The keyboard and ARIA wiring of a tab set, shared by every tablist of the page (tasks, steps).
 * Roving tabindex; arrows move and select, wrapping at the ends; Home and End jump. Both arrow axes work,
 * because the same list is a column on wide screens and a grid of chips on phones.
 *
 *   const tabs = useV3Tabs({ count: 6, selected, onSelect: setSelected, orientation: "vertical" });
 *   <div {...tabs.listProps} aria-label="Tareas">
 *     <button type="button" {...tabs.getTabProps(0)}>Pagos</button> …
 *   </div>
 *   <div {...tabs.getPanelProps(0)}>…</div>
 *
 * Panels that are not selected get `hidden`, so they stay mounted and keep their state.
 */
export function useV3Tabs({ count, selected, onSelect, orientation = "horizontal" }: V3TabsOptions) {
  const baseId = useId();
  const tabs = useRef<(HTMLElement | null)[]>([]);

  const go = (index: number) => {
    const next = (index + count) % count;
    onSelect(next);
    tabs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>, index: number) => {
    let target: number;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") target = index + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") target = index - 1;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = count - 1;
    else return;
    event.preventDefault();
    go(target);
  };

  return {
    listProps: { role: "tablist", "aria-orientation": orientation } as const,
    getTabProps: (index: number) => ({
      role: "tab" as const,
      id: `${baseId}-tab-${index}`,
      "aria-selected": index === selected,
      "aria-controls": `${baseId}-panel-${index}`,
      tabIndex: index === selected ? 0 : -1,
      ref: (node: HTMLElement | null) => {
        tabs.current[index] = node;
      },
      onClick: () => onSelect(index),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => onKeyDown(event, index),
    }),
    getPanelProps: (index: number) => ({
      role: "tabpanel" as const,
      id: `${baseId}-panel-${index}`,
      "aria-labelledby": `${baseId}-tab-${index}`,
      hidden: index !== selected,
    }),
  };
}
