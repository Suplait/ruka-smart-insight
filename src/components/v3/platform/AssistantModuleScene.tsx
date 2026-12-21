import { ArrowRight, ArrowUp, BookOpen, FileText, Lock, Paperclip, Sparkles, Target } from "lucide-react";
import { Sheet, vars, type SceneProps } from "@/components/v3/platform/platformParts";
import { clp } from "@/components/v3/ui/v3Format";
import "@/styles/v3/plat-assistant.css";

/** "$1.284.600" -> 1284600: the sheets of the section print their amounts already formatted. */
const amount = (label: string) => Number(label.replace(/\D/g, ""));
const round100 = (value: number) => Math.round(value / 100) * 100;

/** What the assistant read to answer: the sources are the app's own screens. */
const SOURCES = [
  { label: "Facturas", Icon: FileText },
  { label: "Cuentas contables", Icon: BookOpen },
  { label: "Presupuestos", Icon: Target },
] as const;

/** The two invoices without an account: fixed folios, the amount of the panel split so it adds up. */
const FOLIOS = ["3318", "3342"] as const;

/*
 * Connectors, in units of the canvas (1 = 1em). Wide screens: from the edge of the chat (x 30.3) at the
 * height of the yellow note, through the IA mark (33.2, 31), under the side of the prepared change (x 36).
 * Phones: a short vertical drop between the chat and the change, the mark in the middle.
 */
const WIDE_LINK = "M30.3 33.6C32 33.6 31.5 31 33.2 31C35 31 35.2 25.5 37.6 25.5";
const NARROW_LINK = "M15.5 0.2V6.8";

/**
 * «Asistente»: a question in plain words, the answer drawn from the account (the sources it read, one hero
 * figure, the split by supplier, a yellow note), and the change it prepared, waiting for approval.
 */
export function AssistantModuleScene({ data }: SceneProps) {
  const { assistant, finance, business } = data;
  const account = finance.accounts.find((item) => assistant.change.includes(`«${item.name}»`)) ?? finance.accounts[0];
  const [vendor, pendingLabel] = assistant.changeDetail.split(" · ");

  const spent = amount(account.spent);
  const budget = amount(account.budget);
  const pending = amount(pendingLabel);
  const after = spent + pending;
  const share = Math.round((spent / budget) * 100);
  const shareAfter = Math.round((after / budget) * 100);
  // The bars draw the exact shares, to a tenth; the labels print them rounded.
  const bar = (value: number) => Math.round((value / budget) * 1000) / 10;

  // The month of the account, by supplier: the rows add up to the figure over them.
  const first = round100(spent * 0.46);
  const second = round100(spent * 0.31);
  const split = [
    { name: vendor, value: first },
    { name: finance.rows[0].vendor, value: second },
    { name: "Otros 4 proveedores", value: spent - first - second },
  ];
  const top = Math.max(...split.map((row) => row.value));
  const invoices = [round100(pending * 0.58), pending - round100(pending * 0.58)];

  return (
    <>
      <p className="v3-pas-cap v3-pas-cap--ask">Le preguntas a tus datos</p>

      <Sheet name="pas-chat">
        <div className="v3-pas-head">
          <span className="v3-pas-head__name">
            <Sparkles />
            <b>Asistente</b>
          </span>
          <span className="v3-pas-head__acc">{business}</span>
        </div>

        <div className="v3-pas-chat">
          <p className="v3-pas-ask v3-pas-in" style={vars({ "--t": 240 })}>
            {assistant.question}
          </p>

          <div className="v3-pas-reply">
            <p className="v3-pas-who">
              <span className="v3-pas-avatar">
                <Sparkles />
              </span>
              <b>Asistente</b>
            </p>
            <span className="v3-pas-typing">
              <i />
              <i />
              <i />
            </span>

            <p className="v3-pas-sources">
              <span className="v3-pas-in" style={vars({ "--t": 640 })}>
                Revisé
              </span>
              {SOURCES.map(({ label, Icon }, index) => (
                <span key={label} className="v3-pas-src v3-pas-in" style={vars({ "--t": 680 + index * 60 })}>
                  <Icon />
                  {label}
                </span>
              ))}
            </p>

            <div className="v3-pas-hero v3-pas-in" style={vars({ "--t": 820 })}>
              <p className="v3-pas-k">En {account.name} llevas</p>
              <p className="v3-pas-figure">{account.spent}</p>
              <p className="v3-pas-k">
                de <b>{account.budget}</b> presupuestados · {share}%
              </p>
              <span className="v3-pas-budget">
                <i className="v3-pas-fill" style={vars({ "--p": bar(spent), "--t": 900 })} />
                <i className="v3-pas-fill v3-pas-fill--pending" style={vars({ "--p": bar(pending), "--t": 1100 })} />
              </span>
            </div>

            <p className="v3-pas-label v3-pas-in" style={vars({ "--t": 900 })}>
              Por proveedor
            </p>
            <ul className="v3-pas-split">
              {split.map((row, index) => (
                <li key={row.name} className="v3-pas-in" style={vars({ "--t": 940 + index * 60 })}>
                  <span className="v3-pas-split__name">{row.name}</span>
                  <span className="v3-pas-split__bar">
                    <i className="v3-pas-fill" style={vars({ "--p": Math.round((row.value / top) * 100), "--t": 980 + index * 60 })} />
                  </span>
                  <b>{clp(row.value)}</b>
                </li>
              ))}
            </ul>

            <p className="v3-pas-note v3-pas-in" style={vars({ "--t": 1120 })}>
              <i />
              <span>
                2 facturas de {vendor} no tienen cuenta: <b>{pendingLabel}</b>
              </span>
            </p>
          </div>
        </div>

        <div className="v3-pas-composer">
          <span>Pregunta o pide un cambio…</span>
          <Paperclip />
          <span className="v3-pas-composer__send">
            <ArrowUp />
          </span>
        </div>
      </Sheet>

      <div className="v3-pas-link">
        <svg className="v3-pas-link__wide" viewBox="0 0 56 50" fill="none">
          <path className="v3-pas-line" pathLength={1} d={WIDE_LINK} />
          <circle className="v3-pas-dot" cx={30.3} cy={33.6} r={0.32} />
        </svg>
        <svg className="v3-pas-link__narrow" viewBox="0 0 31 7" fill="none">
          <path className="v3-pas-line" pathLength={1} d={NARROW_LINK} />
        </svg>
        <span className="v3-pas-node">
          <Sparkles />
          IA
        </span>
      </div>

      <p className="v3-pas-cap v3-pas-cap--ok v3-pas-in" style={vars({ "--t": 820 })}>
        Tú apruebas el cambio
      </p>

      <Sheet name="pas-change" order={6} mirror>
        <div className="v3-pas-change">
          <p className="v3-pas-change__kind">
            <span className="v3-pas-tag">
              <Sparkles />
              Cambio preparado
            </span>
          </p>
          <p className="v3-pas-change__title">{assistant.change}</p>

          <ul className="v3-pas-docs">
            {invoices.map((value, index) => (
              <li key={FOLIOS[index]} className="v3-pas-in" style={vars({ "--t": 1240 + index * 70 })}>
                <span className="v3-pas-docs__row">
                  <span>Folio {FOLIOS[index]}</span>
                  <b>{clp(value)}</b>
                </span>
                <span className="v3-pas-docs__move">
                  <s>Sin cuenta</s>
                  <ArrowRight />
                  <em>{account.name}</em>
                </span>
              </li>
            ))}
          </ul>

          <div className="v3-pas-after v3-pas-in" style={vars({ "--t": 1380 })}>
            <p className="v3-pas-after__row">
              <span>Quedas en</span>
              <b>
                {clp(after)} · {shareAfter}%
              </b>
            </p>
            <span className="v3-pas-budget v3-pas-budget--after">
              <i className="v3-pas-fill" style={vars({ "--p": bar(after), "--t": 1420 })} />
            </span>
            <p className="v3-pas-win">Te quedan {clp(budget - after)} del presupuesto</p>
          </div>

          <p className="v3-pas-actions v3-pas-in" style={vars({ "--t": 1460 })}>
            <span className="v3-pas-btn v3-pas-btn--primary">Aprobar</span>
            <span className="v3-pas-btn">Descartar</span>
          </p>
          <p className="v3-pas-lock">
            <Lock />
            Se aplica solo cuando apruebas
          </p>
        </div>
      </Sheet>
    </>
  );
}
