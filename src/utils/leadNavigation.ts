// The deployed intake and both delivery adapters passed real-destination QA.
// Explicit false is retained for compatibility tests and pre-cutover rollback.
export const leadTraceabilityEnabled = () => import.meta.env.VITE_LEAD_TRACEABILITY !== "false";

type LeadNavigation = {
  href: string;
  referrer: string;
  observedAt: number;
};

const pending: LeadNavigation[] = [];

export function currentLeadNavigation(): LeadNavigation {
  return {
    href: window.location.href,
    referrer: document.referrer,
    observedAt: Date.now(),
  };
}

export function queueLeadNavigation() {
  pending.push(currentLeadNavigation());
}

export function takeLeadNavigations() {
  return pending.splice(0);
}
