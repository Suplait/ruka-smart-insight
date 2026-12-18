import { V3Cta, V3Offer, V3TalkLink } from "@/components/v3/ui/V3Button";
import { V3Heading, V3Section } from "@/components/v3/ui/V3Section";
import { V3_DECORATIVE } from "@/components/v3/ui/V3Window";
import { clp } from "@/components/v3/ui/v3Format";
import { v3Close, v3CloseInvoice } from "@/content/v3/close";
import { V3_EXAMPLE_LABELS, V3_VAT_RATE } from "@/content/v3/portal";
import "@/styles/v3/close.css";

/**
 * The close: the invoice of the hero comes back under the beam, lying on the floor of the room, and the page
 * ends on one action. The sheet is a light CSS echo of the opening scene, never a second copy of it.
 */
export function V3Close() {
  const net = v3CloseInvoice.lines.reduce((sum, line) => sum + line.total, 0);
  const total = net + Math.round(net * V3_VAT_RATE);

  return (
    <V3Section id={v3Close.id} labelledBy="empezar-title" contained={false} className="v3-close">
      <div {...V3_DECORATIVE} data-nosnippet="" className="v3-close__stage">
        <span className="v3-close__beam" />
        <span className="v3-close__pool" />
        <div className="v3-close__plane">
          <div className="v3-close__sheet">
            <div className="v3-close__sheet-top">
              <p className="v3-close__issuer">
                <strong>{v3CloseInvoice.issuer}</strong>
                <span>RUT {v3CloseInvoice.issuerRut}</span>
                <span>{v3CloseInvoice.receiver}</span>
              </p>
              <p className="v3-close__sii">
                <span>R.U.T. {v3CloseInvoice.issuerRut}</span>
                <strong>Factura electrónica</strong>
                <b>Nº {v3CloseInvoice.folio}</b>
              </p>
            </div>
            <ul className="v3-close__lines">
              {v3CloseInvoice.lines.map((line) => (
                <li key={line.name}>
                  <span>{line.name}</span>
                  <span>{clp(line.total)}</span>
                </li>
              ))}
            </ul>
            <p className="v3-close__total">
              <span>Total documento</span>
              <strong>{clp(total)}</strong>
            </p>
            <p className="v3-close__example">{V3_EXAMPLE_LABELS.business}</p>
          </div>
        </div>
      </div>

      <div className="v3-container v3-close__copy">
        <div data-v3-reveal="">
          <V3Heading id="empezar-title" size="display" className="v3-close__title">
            {v3Close.titleLead} <span className="v3-close__title-end">{v3Close.titleEnd}</span>
          </V3Heading>
        </div>
        <div data-v3-reveal="" className="v3-close__action">
          <V3Cta location="close" size="lg" objective="active" className="v3-close__cta" />
          <V3Offer className="v3-close__offer" />
        </div>
        <p data-v3-reveal="" className="v3-close__talk">
          {v3Close.talkLead} <V3TalkLink location="close">{v3Close.talkAction}</V3TalkLink>
        </p>
      </div>
    </V3Section>
  );
}
