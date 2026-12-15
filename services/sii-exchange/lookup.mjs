import { readFile } from "node:fs/promises";
import { request } from "node:https";
import { setTimeout as delay } from "node:timers/promises";
import { validRut } from "./rut.mjs";

const maxEntries = 10_000;
const ttl = 72 * 60 * 60 * 1000;

export async function lookupInstitutional(rut) {
  const { SII_DIRECTORY_URL, SII_DIRECTORY_CERT_FILE, SII_DIRECTORY_KEY_FILE } = process.env;
  const url = new URL(SII_DIRECTORY_URL);
  if (url.protocol !== "https:" || url.username || url.password || !SII_DIRECTORY_CERT_FILE || !SII_DIRECTORY_KEY_FILE) {
    throw new Error("Invalid SII directory configuration");
  }
  const [cert, key] = await Promise.all([readFile(SII_DIRECTORY_CERT_FILE), readFile(SII_DIRECTORY_KEY_FILE)]);
  const body = JSON.stringify({ rut });
  return new Promise((resolve, reject) => {
    const req = request(url, {
      cert, key, method: "POST", signal: AbortSignal.timeout(3500),
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) },
    }, async (res) => {
      try {
        if (res.statusCode !== 200) throw new Error("SII directory unavailable");
        let size = 0;
        const chunks = [];
        for await (const chunk of res) {
          size += chunk.length;
          if (size > 8192) throw new Error("SII directory response too large");
          chunks.push(chunk);
        }
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (error) {
        res.destroy();
        reject(error);
      }
    });
    req.on("error", reject);
    req.end(body);
  });
}

function verifiedRecord(data, rut, now) {
  if (validRut(data?.rut) !== rut || ![true, false].includes(data.dteActive)) throw new Error("Invalid directory record");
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
