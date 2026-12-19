import type { CSSProperties } from "react";
import {
  V3_HERO_ARRIVAL,
  V3_HERO_PRICE_LINE,
  V3_HERO_RECEPTION_LINE,
  v3Hero,
  v3HeroStatus,
} from "@/content/v3/hero";
import { useV3Industry } from "@/components/v3/ui/V3Industry";
import { cn } from "@/lib/utils";

/** Typed `--i`: places rows and staggers their animations. */
const index = (i: number) => ({ "--i": i }) as CSSProperties;

function Lock() {
  return (
    <svg viewBox="0 0 16 16" fill="none">
      <rect x="3" y="7" width="10" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" fill="none">
      <path d="m3.6 8.4 2.8 2.8 6-6.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Steps (0 = hero at rest) in which the chip `chip` of a status cell is the one shown. */
const stepsOf = (byStep: readonly number[], chip: number) =>
  byStep.flatMap((shown, step) => (shown === chip ? [String(step)] : [])).join(" ");

/**
 * The invoice as a suspended sheet, opened in depth: paper, SII box, product lines, findings, cost and payroll
 * are separate layers in Z. Each layer is the work of one agent. The whole object is a replica of the product:
 * decorative for assistive technology and excluded from snippets; the message lives in the copy beside it.
 */
export function V3HeroSheet() {
  const { hero } = useV3Industry();
  const { invoice, lines, payroll } = hero;
  return (
    <div className="v3h-stage" aria-hidden="true" data-nosnippet="">
      <div className="v3h-cam">
        <div className="v3h-floor" />
        <div className="v3h-tilt">
          <div className="v3h-enter">
            <div className="v3h-float">
              <div className="v3h-sheet">
                {/* More invoices coming down the light on their own, behind the one in front */}
                <div className="v3h-queue">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="v3h-ghost" style={index(i)}>
                      <i />
                    </div>
                  ))}
                </div>

                {/* Layer 1 · the paper: what the invoices agent brings */}
                <div className="v3h-mirror" />
                <div className="v3h-back" />
                <div className="v3h-edge v3h-edge--r" />
                <div className="v3h-edge v3h-edge--b" />
                <div className="v3h-edge v3h-edge--l" />
                <div className="v3h-edge v3h-edge--t" />
                <div className="v3h-paper">
                  <div className="v3h-ink">
                    <div className="v3h-parties">
                      <span className="v3h-k">Emisor</span>
                      <span className="v3h-issuer">{invoice.issuer}</span>
                      <span className="v3h-rut">RUT {invoice.issuerRut}</span>
                      <span className="v3h-k v3h-k--gap">Receptor</span>
                      <span className="v3h-receiver">{invoice.receiver}</span>
                      <span className="v3h-rut">RUT {invoice.receiverRut}</span>
                    </div>
                    <div className="v3h-meta">
                      <span>
                        Emisión <b>{invoice.issued}</b>
                      </span>
                      <span>
                        Vencimiento <b>{invoice.due}</b>
                      </span>
                    </div>
                    <div className="v3h-thead">
                      <span>Producto</span>
                      <span>Cant.</span>
                      <span>Precio</span>
                      <span>Total neto</span>
                    </div>
                    {lines.map((line, i) => (
                      <div key={line.name} className="v3h-slot" style={index(i)} />
                    ))}
                    <div className="v3h-totals">
                      <div>
                        <span>Neto</span>
                        <span>{invoice.net}</span>
                      </div>
                      <div>
                        <span>IVA 19%</span>
                        <span>{invoice.vat}</span>
                      </div>
                    </div>
                    <div className="v3h-total">
                      <span className="v3h-total-k">Total documento</span>
                      <span className="v3h-total-v">{invoice.total}</span>
                    </div>
                    {/* The product's own panel: review, reception and payment of this invoice */}
                    <div className="v3h-status">
                      {v3HeroStatus.map((cell) => (
                        <div key={cell.label} className="v3h-status-cell">
                          <span className="v3h-status-k">{cell.label}</span>
                          <span className="v3h-status-chips">
                            {cell.chips.map((chip, k) => (
                              <span key={chip.label} className={`v3h-chip v3h-chip--${chip.tone}`} data-on={stepsOf(cell.byStep, k)}>
                                {chip.lock ? <Lock /> : null}
                                {chip.label}
                              </span>
                            ))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="v3h-sheen" />
                </div>
                <div className="v3h-example">{v3Hero.example}</div>

                {/* The fiscal box of the SII, which lifts off as the invoice arrives */}
                <div className="v3h-sii">
                  <span>R.U.T. {invoice.issuerRut}</span>
                  <strong>FACTURA ELECTRÓNICA</strong>
                  <b>Nº {invoice.folio}</b>
                </div>
                <div className="v3h-arrival">
                  <span className="v3h-chip v3h-chip--ok">
                    <Check />
                    {V3_HERO_ARRIVAL}
                  </span>
                </div>

                {/* Layer 2 · the product lines as data (supplies agent) */}
                {lines.map((line, i) => (
                  <div key={line.name} className="v3h-rowshadow" style={index(i)} />
                ))}
                {lines.map((line, i) => (
                  <div
                    key={line.name}
                    className={cn("v3h-row", i === V3_HERO_PRICE_LINE && "v3h-row--price", i === V3_HERO_RECEPTION_LINE && "v3h-row--reception")}
                    style={index(i)}
                  >
                    <span className="v3h-row-main">
                      <span className="v3h-row-name">{line.name}</span>
                      <span className="v3h-row-sub">
                        {line.qty} × <b>{line.price}</b>
                      </span>
                    </span>
                    <span className="v3h-row-data">
                      <span className="v3h-row-qty">{line.qty}</span>
                      <span className="v3h-row-price">{line.price}</span>
                      <span className="v3h-row-total">{line.total}</span>
                    </span>
                    <span className="v3h-row-supply">
                      <em>Insumo</em>
                      <u>{line.supply}</u>
                    </span>
                  </div>
                ))}

                {/* Reading: a plane of light perpendicular to the paper */}
                <div className="v3h-scan">
                  <div className="v3h-scan-line" />
                  <div className="v3h-scan-plane" />
                </div>

                {/* Layer 3 · prices agent */}
                <div className="v3h-tag v3h-tag--price" style={index(V3_HERO_PRICE_LINE)}>
                  <span className="v3h-leader" />
                  <span className="v3h-tag-body">
                    <i />
                    {invoice.price.tag}
                  </span>
                  <span className="v3h-tag-more">
                    <span>
                      Precio pactado <b>{invoice.price.agreed}</b>
                    </span>
                    <span>
                      Precio facturado <b>{invoice.price.billed}</b>
                    </span>
                  </span>
                </div>

                {/* Layer 4 · reception agent */}
                <div className="v3h-tag v3h-tag--reception" style={index(V3_HERO_RECEPTION_LINE)}>
                  <span className="v3h-leader" />
                  <span className="v3h-tag-body">
                    <i />
                    {invoice.reception.tag}
                  </span>
                  <span className="v3h-tag-more">
                    <span>
                      Facturado <b>{invoice.reception.billed}</b>
                    </span>
                    <span>
                      Recibido <b>{invoice.reception.received}</b>
                    </span>
                  </span>
                </div>

                {/* Layer 5 · costs agent */}
                <div className="v3h-cost">
                  <span className="v3h-cost-k">{invoice.cost.label}</span>
                  <span className="v3h-cost-name">{invoice.cost.supply}</span>
                  <span className="v3h-cost-unit">{invoice.cost.unitLabel}</span>
                  <span className="v3h-cost-v">{invoice.cost.value}</span>
                  <span className="v3h-cost-foot">
                    <span>
                      {invoice.cost.previousLabel} <b>{invoice.cost.previous}</b>
                    </span>
                    <span className="v3h-chip v3h-chip--danger">{invoice.cost.change}</span>
                  </span>
                </div>

                {/* Layer 6 · payments agent: the payroll file; the transfer is yours, in your bank */}
                <div className="v3h-payroll">
                  <div className="v3h-payroll-head">
                    <span>{payroll.title}</span>
                    <b>{payroll.bank}</b>
                  </div>
                  {payroll.rows.map((row) => (
                    <div key={row.folio} className="v3h-payroll-row">
                      <span>{row.supplier}</span>
                      <span>{row.folio}</span>
                      <b>{row.amount}</b>
                    </div>
                  ))}
                  <div className="v3h-payroll-total">
                    <span>{payroll.totalLabel}</span>
                    <b>{payroll.total}</b>
                  </div>
                  <div className="v3h-payroll-file">
                    <span className="v3h-payroll-btn">{payroll.file}</span>
                    <span>{payroll.note}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
