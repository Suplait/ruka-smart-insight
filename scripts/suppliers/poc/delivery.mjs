const unavailable = "La ficha no está disponible temporalmente. Intenta nuevamente en unos minutos.";
const withdrawn = { status: 410, html: errorPage("Ficha retirada.") };
const freshCache = "public, s-maxage=30, stale-while-revalidate=90";

function errorPage(message) {
  return `<!doctype html><html lang="es-CL"><meta charset="utf-8"><title>Directorio de proveedores</title><main><h1>${message}</h1></main></html>`;
}

export function createDelivery({ records, render, lookup, now = Date.now }) {
  const entries = new Map(records.map((entry) => [entry.profile.slug, entry]));
  const warm = new Map();
  const withdrawals = new Map();

  return async (slug) => {
    const entry = entries.get(slug);
    if (!entry) return { status: 404, html: errorPage("Ficha fuera de la prueba.") };

    const priorWithdrawal = withdrawals.get(slug);
    try {
      const result = await lookup(slug);
      if (withdrawals.get(slug) !== priorWithdrawal) return withdrawn;
      if (result?.slug === slug && result.state === "withdrawn") {
        warm.delete(slug);
        withdrawals.set(slug, Symbol());
        return withdrawn;
      }
      if (result?.slug !== slug || result.state !== "active") {
        throw new Error("Upstream could not confirm the reviewed profile");
      }
      if (result.revision !== entry.revision) {
        warm.delete(slug);
        throw new Error("Upstream revision has changed");
      }
      const html = render(entry.profile);
      warm.set(slug, { html, expiresAt: now() + 120_000 });
      return { status: 200, html, profile: entry.profile, cdn: freshCache, delivery: "ssr" };
    } catch {
      const cached = warm.get(slug);
      if (cached && cached.expiresAt > now()) {
        return { status: 200, html: cached.html, profile: entry.profile, delivery: "stale" };
      }
      warm.delete(slug);
      return { status: 503, html: errorPage(unavailable) };
    }
  };
}
