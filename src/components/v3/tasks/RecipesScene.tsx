import { vars } from "@/components/v3/tasks/sceneParts";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { clp } from "@/components/v3/ui/v3Format";
import { V3_VAT_RATE } from "@/content/v3/portal";
import { cn } from "@/lib/utils";
import "@/styles/v3/costs.css";

/** The column is 30 units tall in both layouts (costs.css); keys closer than this are pushed apart. */
const COLUMN = 30;
const KEY_GAP = 1.5;
/** Blocks of the column, riser and «Otros» included. */
const MAX_BLOCKS = 4;

const pct = (value: number) => `${value.toFixed(1).replace(".", ",")}%`;

type Block = {
  name: string;
  cost: number;
  before: number;
  /** Rise of the purchase price, in %, on the one component that got dearer. */
  rise?: number;
  tone: string;
};

/**
 * «Conocer mis costos y márgenes» · «Dónde se va cada peso». One column is the net sale of one unit: the cost of
 * each component at the price of its last purchase, stacked, and on top what the sale leaves. The component the
 * hero invoice made dearer grows on stage and pushes the margin down from where it was.
 */
export function RecipesScene() {
  const seed = useV3Industry().seed.costs;

  const lines = seed.components.map((item) => ({
    name: item.name,
    cost: Math.round(item.qty * item.unitPrice),
    before: Math.round(item.qty * (item.previousUnitPrice ?? item.unitPrice)),
    rise: item.previousUnitPrice ? Math.round((item.unitPrice / item.previousUnitPrice - 1) * 100) : undefined,
  }));
  const riser = lines.find((line) => line.rise !== undefined);
  const others = lines.filter((line) => line !== riser).sort((a, b) => b.cost - a.cost);
  const room = MAX_BLOCKS - (riser ? 1 : 0);
  const named = others.length <= room ? others : others.slice(0, room - 1);
  const rest = others.slice(named.length);
  const restCost = rest.reduce((sum, line) => sum + line.cost, 0);

  // Bottom to top: the small ones grouped, the rest from largest to smallest, and the riser against the margin.
  const blocks: Block[] = [
    ...(rest.length ? [{ name: "Otros", cost: restCost, before: restCost, tone: "rest" }] : []),
    ...named.map((line, index) => ({ ...line, tone: `c${index}` })),
    ...(riser ? [{ ...riser, tone: "up" }] : []),
  ];

  const cost = lines.reduce((sum, line) => sum + line.cost, 0);
  const before = lines.reduce((sum, line) => sum + line.before, 0);
  const net = seed.price / (1 + V3_VAT_RATE);
  const share = (value: number) => (value / net) * 100;
  const margin = 100 - share(cost);
  const marginBefore = 100 - share(before);

  // Keys sit level with their block, from the top of the column, pushed apart when blocks are thin.
  const tops: number[] = [];
  let floor = 0;
  for (let index = blocks.length - 1; index >= 0; index -= 1) {
    const below = blocks.slice(0, index).reduce((sum, block) => sum + share(block.cost), 0);
    const centre = (COLUMN * (100 - below - share(blocks[index].cost) / 2)) / 100;
    floor = Math.max(centre, tops.length ? floor + KEY_GAP : 0);
    tops.unshift(floor);
  }
  const overflow = Math.max(0, (tops[0] ?? 0) - (COLUMN - KEY_GAP / 2));
  const keyTops = tops.map((top) => top - overflow);

  return (
    <div className="v3-cos">
      <div className="v3-tasks-sheet v3-tasks-sheet--cos-card" style={vars({ "--d": 0 })}>
        <span className="v3-tasks-sheet__mirror" />
        <div className="v3-tasks-sheet__paper v3-cos-paper">
          <p className="v3-tasks-title v3-cos-name">{seed.name}</p>
          <p className="v3-cos-price">
            <b>{clp(seed.price)}</b>
            <span>{clp(net)} sin IVA</span>
          </p>
        </div>

        <div className="v3-cos-chart" style={vars({ "--m": margin, "--c0": 100 - marginBefore, "--n": blocks.length })}>
          <div className="v3-cos-col">
            {(["front", "side"] as const).map((face) => (
              <div key={face} className={`v3-cos-face v3-cos-face--${face}`}>
                {blocks.map((block, index) => (
                  <i
                    key={block.name}
                    className={cn("v3-cos-blk", `v3-cos-blk--${block.tone}`)}
                    style={vars({ "--s": share(block.cost), "--s0": share(block.before), "--i": index })}
                  />
                ))}
                <i className="v3-cos-blk v3-cos-blk--margin" />
              </div>
            ))}
            {riser ? <i className="v3-cos-ghost" /> : null}
            {riser?.rise !== undefined ? (
              <em className="v3-cos-tag" style={vars({ "--b": share(cost) - share(riser.cost) / 2 })}>
                +{riser.rise}%
              </em>
            ) : null}
          </div>

          <ul className="v3-cos-keys">
            {blocks.map((block, index) => (
              <li
                key={block.name}
                className={cn("v3-cos-key", `v3-cos-key--${block.tone}`)}
                style={vars({ "--y": keyTops[index], "--i": index })}
              >
                <i />
                <span>{block.name}</span>
                <b>{clp(block.cost)}</b>
              </li>
            ))}
          </ul>

          <div className="v3-cos-sum" style={vars({ "--y": (COLUMN * margin) / 200 })}>
            <p className="v3-cos-sum__label">
              Margen <b>{clp(net - cost)}</b>
            </p>
            <p className="v3-cos-fig">
              {riser ? <span className="v3-cos-fig__old">{pct(marginBefore)}</span> : null}
              <span className="v3-cos-fig__now">{pct(margin)}</span>
            </p>
            {riser ? (
              <p className="v3-cos-sum__before">
                <i />
                antes {pct(marginBefore)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
