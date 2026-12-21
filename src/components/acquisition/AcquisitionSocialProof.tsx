import { V3ClientLogos } from "@/components/v3/ui/V3ClientLogos";

export function AcquisitionSocialProof() {
  return (
    <section aria-labelledby="acquisition-social-proof-title" className="border-y border-v3-line py-8 sm:py-10">
      <h2 id="acquisition-social-proof-title" className="v3-body max-w-2xl text-balance !text-v3-soft">
        Ruka ya procesa millones de registros operativos para cientos de empresas.
      </h2>
      <V3ClientLogos className="!mt-7 !gap-x-8 !gap-y-6 [--v3-logo-h:22px] sm:!gap-x-10" />
    </section>
  );
}
