import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3CtaBlock } from "@/components/v3/ui/V3Button";
import { supplierHeading } from "./supplierStyles";

/**
 * The invitation for whoever buys from this company, right after its identity. It speaks about the visitor's own
 * invoices: it never states that this company changed its prices or has a relation with Ruka.
 *
 * Checked against ruka_v3: three months of history (self_onboarding/initial_load.rb), alerts over the usual price
 * (self_onboarding/guides.rb) and the product detail that only a certificate or the representative's key brings
 * (self_onboarding/objective.rb). Change this copy only together with them.
 */
export function SupplierPriceInvite({ name }: { name: string }) {
  return (
    <V3Card
      as="section"
      variant="panel"
      aria-labelledby="precios-proveedor"
      data-v3-section="supplier_prices"
      className="mb-10 grid gap-6 lg:mb-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16"
    >
      <div className="min-w-0">
        <h2 id="precios-proveedor" className={`${supplierHeading} break-words`}>
          ¿Le compras a {name}?
        </h2>
        <p className="v3-body mt-3 max-w-2xl">
          Revisa si cambió el precio de lo que le compras. Ruka trae tus
          facturas de los últimos 3 meses desde el SII y te muestra qué
          productos subieron sobre lo habitual.
        </p>
        <p className="v3-hint">
          Para comparar producto por producto necesitas la clave del
          representante legal en el SII o un certificado digital. Ruka compara
          solo tus propias facturas: no publica los precios de esta empresa.
        </p>
      </div>
      <V3CtaBlock
        location="supplier_prices"
        objective="prices"
        campaign="directorio-precios"
      />
    </V3Card>
  );
}
