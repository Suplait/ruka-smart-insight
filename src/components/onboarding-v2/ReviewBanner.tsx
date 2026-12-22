import { Eye } from "lucide-react";
import { V3Badge } from "@/components/v3/ds/V3Surface";

type ReviewBannerProps = {
  detail?: string;
};

export function ReviewBanner({ detail }: ReviewBannerProps) {
  return (
    <div className="sticky top-0 z-50 border-b border-v3-line-strong bg-v3-raise px-4 py-2 text-v3-soft">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[13px] font-semibold">
        <span className="inline-flex items-center gap-2 text-v3-fg">
          <Eye className="h-4 w-4 text-v3-accent" aria-hidden="true" />
          MODO REVIEW
        </span>
        <span className="font-medium text-v3-soft">No se guardará ni enviará información.</span>
        {detail ? <V3Badge>{detail}</V3Badge> : null}
      </div>
    </div>
  );
}
