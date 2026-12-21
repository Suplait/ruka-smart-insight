import { createHmac } from "node:crypto";
import { validRut } from "./rut.mjs";

export const action = "sii_exchange_lookup";
const allowedRut = "77.525.124-7";
const reply = (status, error) => ({ status, body: { error } });

export function createSiteLookup({ fetcher = fetch, env = process.env, now = Date.now } = {}) {
  const limits = new Map();
  let window = -1;

  return async (ip, input, token) => {
    const minute = Math.floor(now() / 60_000);
    if (minute !== window) {
      window = minute;
      limits.clear();
    }
    const count = limits.get(ip) ?? 0;
    if (count >= 30 || (!count && limits.size >= 10_000)) return reply(429, "rate_limit");
    limits.set(ip, count + 1);

    const rut = validRut(input);
    if (!rut) return reply(400, "invalid_rut");
    if (rut !== allowedRut) return reply(403, "rut_not_allowed");
    if (typeof token !== "string" || !token || token.length > 2048) return reply(403, "turnstile_failed");

    const { TURNSTILE_SECRET_KEY, TURNSTILE_HOSTNAME, BILLER_SII_EXCHANGE_URL, BILLER_SII_EXCHANGE_TOKEN } = env;
    if (!TURNSTILE_SECRET_KEY || !TURNSTILE_HOSTNAME || !BILLER_SII_EXCHANGE_URL || !BILLER_SII_EXCHANGE_TOKEN) {
      return reply(503, "unavailable");
    }

    try {
      const url = new URL(BILLER_SII_EXCHANGE_URL);
      if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/internal/sii/exchange-lookup") {
        return reply(503, "unavailable");
      }

      const verification = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token }),
        redirect: "error",
        signal: AbortSignal.timeout(4000),
      });
      if (!verification.ok) return reply(503, "unavailable");
      const result = await verification.json();
      if (result.success !== true || result.hostname !== TURNSTILE_HOSTNAME || result.action !== action) {
        return reply(403, "turnstile_failed");
      }

      const response = await fetcher(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${BILLER_SII_EXCHANGE_TOKEN}`,
          "Content-Type": "application/json",
          "X-Ruka-Lookup-Client": createHmac("sha256", BILLER_SII_EXCHANGE_TOKEN).update(`sii-lookup:${ip}`).digest("hex"),
        },
        body: JSON.stringify({ rut }),
        redirect: "error",
        signal: AbortSignal.timeout(20_000),
      });
      if (response.status === 429) return reply(429, "rate_limit");
      if (!response.ok) return reply(503, "unavailable");

      const data = await response.json();
      if (validRut(data.rut) !== rut || typeof data.name !== "string" || !data.name.trim() || data.name.length > 250 ||
          ![true, false, null].includes(data.dteActive) || typeof data.checkedAt !== "string" || !Number.isFinite(Date.parse(data.checkedAt)) ||
          (data.email !== null && (data.dteActive !== true || typeof data.email !== "string" || data.email.length > 254 ||
            !/^[a-z0-9.!_'+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(data.email)))) return reply(503, "unavailable");
      const { name, email, dteActive, checkedAt } = data;
      return { status: 200, body: { rut, name, email, dteActive, checkedAt } };
    } catch {
      return reply(503, "unavailable");
    }
  };
}
