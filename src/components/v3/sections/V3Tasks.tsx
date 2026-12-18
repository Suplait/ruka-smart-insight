import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { TaskScene } from "@/components/v3/tasks/TaskScene";
import { useTasksStage } from "@/components/v3/tasks/useTasksStage";
import { useV3Journey } from "@/components/v3/ui/V3Journey";
import { V3_DECORATIVE } from "@/components/v3/ui/V3Window";
import { useV3Tabs } from "@/components/v3/ui/v3Tabs";
import { V3_ACTORS, V3_OBJECTIVES } from "@/content/v3/portal";
import { V3_TASK_LINKS, V3_TASK_ORDER, v3Tasks, v3TasksBeyond } from "@/content/v3/tasks";
import { trackV3, usePortalHref, type V3Objective } from "@/utils/v3Onboarding";
import "@/styles/v3/tasks.css";

const COUNT = V3_TASK_ORDER.length;
const TITLE_ID = `${v3Tasks.id}-title`;
const labelId = (objective: V3Objective) => `${v3Tasks.id}-${objective}`;
const numeral = (index: number) => String(index + 1).padStart(2, "0");

type TaskPanelProps = {
  objective: V3Objective;
  index: number;
  active: boolean;
  /** Id the tab points at with `aria-controls`. */
  id: string;
};

/**
 * One task, complete in the server HTML: label, agent, promise, the three steps with who does each,
 * the honest limit, the contextual link and its scene. On wide screens only the active one shows its body
 * (`data-state` + CSS, never `hidden`); on phones the six are stacked and all of them are open.
 */
function TaskPanel({ objective, index, active, id }: TaskPanelProps) {
  const task = V3_OBJECTIVES[objective];
  const link = V3_TASK_LINKS[objective];
  const href = usePortalHref({ objective });
  return (
    <div
      id={id}
      role="tabpanel"
      aria-labelledby={labelId(objective)}
      data-state={active ? "active" : "inactive"}
      className="v3-tasks__item"
      style={{ "--v3-tasks-n": index } as CSSProperties}
    >
      <p aria-hidden="true" className="v3-tasks__num v3-num">
        {numeral(index)}
      </p>
      <h3 id={labelId(objective)} className="v3-tasks__label">
        {task.label}
      </h3>
      <div className="v3-tasks__body">
        <p className="v3-tasks__agent">{task.agent}</p>
        <p className="v3-tasks__promise">{task.promise}</p>
        <ol className="v3-tasks__steps">
          {task.how.map((step) => (
            <li key={step.text} data-actor={step.actor}>
              <span className="v3-tasks__actor">{V3_ACTORS[step.actor]}</span>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
        <p className="v3-tasks__limit">{task.limit}</p>
        <p className="v3-tasks__links">
          <a
            href={href}
            data-v3-cta=""
            className="v3-tasks__start"
            onClick={() => trackV3("v3_cta_click", { cta_location: "tasks", cta_target: "selfonboarding", objective })}
          >
            {v3Tasks.start}
            <ArrowRight aria-hidden="true" strokeWidth={2.25} />
          </a>
          <Link to={link.href} className="v3-link v3-tasks__more">
            {link.label}
          </Link>
        </p>
      </div>
      <div {...V3_DECORATIVE} data-nosnippet="" data-v3-task-scene="" className="v3-tasks__scene">
        <TaskScene objective={objective} />
      </div>
    </div>
  );
}

/**
 * «Tareas»: the centre of the page. Six tasks, one agent each, told in the order an invoice lives.
 * Wide screens: a typographic list on the left and one large scene on the right, pinned while the scroll
 * walks the six (the scroll is never taken: it just keeps going). Phones: six stacked blocks, each with its scene.
 */
export function V3Tasks() {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { setObjective } = useV3Journey();

  // The rest of the page (header and fixed bar) follows the task the visitor is looking at, once they move.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) setObjective(V3_TASK_ORDER[active]);
  }, [active, setObjective]);

  const onStep = useCallback((index: number) => {
    moved.current = true;
    setActive(index);
  }, []);
  const { goTo } = useTasksStage({ rootRef, trackRef, count: COUNT, onStep });

  const select = (index: number) => {
    moved.current = true;
    setActive(index);
    goTo(index);
    trackV3("v3_task_select", { objective: V3_TASK_ORDER[index] });
  };
  const tabs = useV3Tabs({ count: COUNT, selected: active, onSelect: select, orientation: "vertical" });

  return (
    <section ref={rootRef} id={v3Tasks.id} data-v3-section={v3Tasks.id} aria-labelledby={TITLE_ID} className="v3-section v3-tasks">
      <div className="v3-container">
        <header className="v3-tasks__head">
          <div data-v3-reveal="">
            <h2 id={TITLE_ID} className="v3-h2 v3-tasks__title">
              {v3Tasks.title}
            </h2>
          </div>
          <p data-v3-reveal="" style={{ "--v3-i": 1 } as CSSProperties} className="v3-lead v3-tasks__lead">
            {v3Tasks.lead}
          </p>
        </header>
      </div>
      <div ref={trackRef} className="v3-tasks__track">
        <div className="v3-tasks__pin">
          <div aria-hidden="true" className="v3-tasks__light" />
          <div className="v3-container v3-tasks__stage">
            <div className="v3-tasks__list" style={{ "--v3-tasks-active": active } as CSSProperties}>
              <span aria-hidden="true" className="v3-tasks__rail">
                <i />
              </span>
              <div {...tabs.listProps} aria-label={v3Tasks.tablist} className="v3-tasks__tabs">
                {V3_TASK_ORDER.map((objective, index) => (
                  <button key={objective} type="button" {...tabs.getTabProps(index)} aria-labelledby={labelId(objective)} className="v3-tasks__tab" />
                ))}
              </div>
              {V3_TASK_ORDER.map((objective, index) => (
                <TaskPanel key={objective} objective={objective} index={index} active={index === active} id={tabs.getTabProps(index)["aria-controls"]} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="v3-container v3-tasks__beyond">
        <h3 data-v3-reveal="" className="v3-tasks__beyond-title">
          {v3TasksBeyond.title}
        </h3>
        <dl className="v3-tasks__beyond-list">
          {v3TasksBeyond.items.map((item, index) => (
            <div key={item.label} data-v3-reveal="" style={{ "--v3-i": index + 1 } as CSSProperties}>
              <dt>{item.label}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
