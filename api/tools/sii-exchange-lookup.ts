import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";
import { createSiteLookup } from "../../services/sii-exchange/site.mjs";

const lookup = createSiteLookup();

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nosnippet");
  const send = (status: number, value: unknown) => {
    res.statusCode = status;
    res.end(JSON.stringify(value));
  };
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(405, { error: "method" });
  }
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
    return send(415, { error: "content_type" });
  }
  if (Number(req.headers["content-length"]) > 2304) return send(413, { error: "body_size" });
  let body: unknown;
  try {
    if (req.body !== undefined) {
      body = req.body;
    } else {
      let text = "";
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        text += String(chunk);
        if (text.length > 2304) return send(413, { error: "body_size" });
      }
      body = JSON.parse(text);
    }
  } catch {
    return send(400, { error: "invalid_rut" });
  }

  const trustedIp = process.env.VERCEL === "1"
    ? req.headers["x-vercel-forwarded-for"]
    : req.socket.remoteAddress ? undefined : req.headers["x-ruka-client-ip"];
  const ip = typeof trustedIp === "string" && isIP(trustedIp)
    ? trustedIp
    : req.socket.remoteAddress ?? "unknown";
  const input = typeof body === "object" && body ? body as Record<string, unknown> : {};
  const result = await lookup(ip, input.rut, input.turnstileToken);
  if (result.status === 429) res.setHeader("Retry-After", "60");
  return send(result.status, result.body);
}
