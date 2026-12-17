import { setTimeout as delay } from "node:timers/promises";
import { validRut } from "./rut.mjs";
import { lookupInstitutional } from "./sii.mjs";

const maxEntries = 10_000;
const ttl = 72 * 60 * 60 * 1000;

function verifiedRecord(data, rut, now) {
  if (validRut(data?.rut) !== rut || ![true, false, null].includes(data.dteActive)) throw new Error("Invalid directory record");
  const { name, email, dteActive } = data;
  if (typeof name !== "string" || !name.trim() || name.length > 250 ||
    (email !== null && (typeof email !== "string" || email.length > 254 ||
      !/^[a-z0-9.!_'+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email))) ||
    (!dteActive && email !== null)) throw new Error("Invalid directory record");
  return { rut, name: name.trim(), email, dteActive, checkedAt: new Date(now).toISOString() };
}

export function createLookup({ upstream = lookupInstitutional, now = Date.now, wait = delay } = {}) {
  // shortcut: process-local cache and limits, move to shared storage if deploying multiple instances.
  const cache = new Map();
  const limits = new Map();
  const pending = new Map();

  return async (ip, input) => {
    const time = now();
    const bucket = Math.floor(time / 60_000);
    for (const [key, value] of limits) {
      if (value.bucket !== bucket) limits.delete(key);
      else break;
    }
    const count = limits.get(ip)?.count ?? 0;
    if (count >= 30 || (!count && limits.size >= maxEntries)) return { status: 429, body: { error: "rate_limit" } };
    limits.set(ip, { count: count + 1, bucket });

    const rut = validRut(input);
    if (!rut) return { status: 400, body: { error: "invalid_rut" } };
    const cached = cache.get(rut);
    if (cached && cached.expires > time) return { status: 200, body: cached.record };
    if (pending.has(rut)) return pending.get(rut);
    if (pending.size >= 12) return { status: 503, body: { error: "unavailable" } };

    const lookup = (async () => {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const record = verifiedRecord(await upstream(rut), rut, now());
          if (cache.size >= maxEntries) cache.delete(cache.keys().next().value);
          cache.set(rut, { record, expires: now() + ttl });
          return { status: 200, body: record };
        } catch {
          if (attempt === 0) await wait(500);
        }
      }
      return { status: 503, body: { error: "unavailable" } };
    })();
    pending.set(rut, lookup);
    try {
      return await lookup;
    } finally {
      pending.delete(rut);
    }
  };
}
