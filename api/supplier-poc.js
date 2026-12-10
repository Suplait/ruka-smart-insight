import { loadArtifacts } from "../scripts/suppliers/poc/artifacts.mjs";
import { createDelivery } from "../scripts/suppliers/poc/delivery.mjs";

async function loadDelivery() {
  const base = new URL(process.env.SUPPLIER_POC_UPSTREAM);
  const token = process.env.SUPPLIER_POC_TOKEN;
  if (base.protocol !== "https:" || base.username || base.password || !token) {
    throw new Error("Invalid preview upstream configuration");
  }
  return createDelivery({
    ...await loadArtifacts(),
    lookup: async (slug) => {
      const url = new URL(`/api/suppliers/${encodeURIComponent(slug)}`, base);
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(1500),
      });
      if (!response.ok) throw new Error("Preview upstream unavailable");
      return response.json();
    },
  });
}

export function createHandler({ enabled, load }) {
  let delivery;
  return async (request, response) => {
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.setHeader("X-Robots-Tag", "noindex, nofollow");
    response.setHeader("Cache-Control", "private, no-store");
    const method = request.method;
    const send = (status, html) => {
      response.statusCode = status;
      response.end(method === "HEAD" ? undefined : html);
    };
    if (!enabled()) {
      return send(404, "Prueba no habilitada.");
    }
    if (method !== "GET" && method !== "HEAD") {
      response.setHeader("Allow", "GET, HEAD");
      return send(405, "Método no permitido.");
    }
    try {
      const slug = request.query?.slug;
      delivery ??= load().catch((error) => {
        delivery = undefined;
        throw error;
      });
      const result = await (await delivery)(slug);
      const json = request.query?.format === "json";
      if (result.cdn && !json) response.setHeader("Vercel-CDN-Cache-Control", result.cdn);
      if (result.delivery) response.setHeader("X-Supplier-Delivery", result.delivery);
      if (result.status === 503) response.setHeader("Retry-After", "30");
      if (json) response.setHeader("Content-Type", "application/json; charset=utf-8");
      return send(result.status, json ? JSON.stringify(result.profile ?? null) : result.html);
    } catch {
      response.setHeader("Retry-After", "30");
      return send(503, "<!doctype html><html lang=\"es-CL\"><title>Directorio de proveedores</title><main><h1>Ficha temporalmente no disponible.</h1></main></html>");
    }
  };
}

export default createHandler({
  enabled: () => process.env.VERCEL_ENV === "preview" && process.env.SUPPLIER_POC_ENABLED === "1",
  load: loadDelivery,
});
