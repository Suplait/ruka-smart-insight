import "@/styles/v3/base.css";
import "@/styles/v3/marketing.css";
import "@/styles/v3/system.css";
import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ReviewBanner } from "@/components/onboarding-v2/ReviewBanner";
import { V3Backdrop } from "@/components/v3/ui/V3Backdrop";
import { V3Logo, V3LogoSprite } from "@/components/v3/ui/V3Logo";
import { cn } from "@/lib/utils";

type OnboardingFrameProps = {
  isReview?: boolean;
  reviewDetail?: string;
  /** Center the step in the height the screen has left. */
  centered?: boolean;
  children: ReactNode;
};

/** The room of the booking steps: only the logo and the task, without the site's navigation. */
export function OnboardingFrame({ isReview = false, reviewDetail, centered = false, children }: OnboardingFrameProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="v3-root v3-mkt flex flex-col">
      <V3LogoSprite />
      <V3Backdrop />
      {isReview ? <ReviewBanner detail={reviewDetail} /> : null}
      <header className="relative z-[2]">
        <div className="v3-container !pt-4 lg:!pt-6">
          <Link to="/" aria-label="Ir al inicio de Ruka" className="inline-flex min-h-11 items-center">
            <V3Logo height={26} label="" />
          </Link>
        </div>
      </header>
      <main className={cn("v3-main v3-page flex-1 !pb-16 !pt-8 lg:!pb-20 lg:!pt-10", centered && "grid items-center")}>
        <div className="v3-container min-w-0">{children}</div>
      </main>
    </div>
  );
}
