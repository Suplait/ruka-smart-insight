export default async function handler(request, response) {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Robots-Tag", "noindex");
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "method_not_allowed" });
  }
  try {
    const token = process.env.SUPPLIER_API_TOKEN;
    const url = new URL("/api/suppliers/search", process.env.SUPPLIER_API_ORIGIN);
    const localRuntime = ["development", "test"].includes(process.env.NODE_ENV) &&
      (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "development");
    const localHttp = localRuntime && url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((!localHttp && url.protocol !== "https:") || !token || url.username || url.password) {
      throw new Error("Invalid API configuration");
    }
    const incoming = new URL(request.url, "http://localhost");
    for (const field of ["q", "category", "region", "page", "limit"]) {
      const value = incoming.searchParams.get(field);
      if (value !== null) url.searchParams.set(field, value);
    }
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(4200),
    });
    if (upstream.status !== 200 && upstream.status !== 400) throw new Error("Directory API unavailable");
    return response.status(upstream.status).json(await upstream.json());
  } catch {
    response.setHeader("Retry-After", "5");
    return response.status(503).json({ error: "directory_unavailable" });
  }
}
