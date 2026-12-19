/**
 * The fixed background of the page: deep night ink, nothing else. Every section brings its own single light source,
 * so the backdrop stays empty on purpose (no grid, no rules).
 */
export function V3Backdrop() {
  return <div aria-hidden="true" className="v3-backdrop" />;
}
