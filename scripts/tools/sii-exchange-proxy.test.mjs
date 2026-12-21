import assert from "node:assert/strict";
import { test } from "node:test";
import { action, createSiteLookup } from "../../services/sii-exchange/site.mjs";

const rut = "77.525.124-7";
const env = {
  TURNSTILE_SECRET_KEY: "demo-cloudflare-secret",
  TURNSTILE_HOSTNAME: "www.ruka.ai",
  BILLER_SII_EXCHANGE_URL: "https://biller.example.test/internal/sii/exchange-lookup",
  BILLER_SII_EXCHANGE_TOKEN: "demo-biller-secret",
};
const challenge = { success: true, hostname: env.TURNSTILE_HOSTNAME, action };
const record = { rut, name: "Demo", email: "xml@example.test", dteActive: true, checkedAt: "2026-12-17T13:00:00Z" };
const json = (data) => new Response(JSON.stringify(data));

test("validates each new Turnstile token before forwarding only the RUT to Biller", async () => {
  const calls = [];
  const lookup = createSiteLookup({ env, fetcher: async (url, options) => {
    calls.push({ url: String(url), options });
    return calls.length % 2 ? json(challenge) : json(record);
  } });
  assert.deepEqual(await lookup("client", rut, "first"), { status: 200, body: record });
  assert.deepEqual(await lookup("client", rut, "second"), { status: 200, body: record });
  assert.deepEqual(await lookup("another-client", rut, "third"), { status: 200, body: record });
  assert.match(calls[0].url, /challenges.cloudflare.com\/turnstile\/v0\/siteverify$/);
  assert.equal(calls[0].options.body.get("response"), "first");
  assert.equal(calls[2].options.body.get("response"), "second");
  assert.deepEqual(JSON.parse(calls[1].options.body), { rut });
  assert.equal(calls[1].options.headers.Authorization, "Bearer demo-biller-secret");
  const client = calls[1].options.headers["X-Ruka-Lookup-Client"];
  assert.match(client, /^[a-f0-9]{64}$/);
  assert.equal(calls[3].options.headers["X-Ruka-Lookup-Client"], client);
  assert.notEqual(calls[5].options.headers["X-Ruka-Lookup-Client"], client);
});

test("rejects missing, expired, reused, and wrong-scope tokens before Biller", async () => {
  const replies = [
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { ...challenge, hostname: "other.example.test" },
    { ...challenge, action: "other-action" },
  ];
  let calls = 0;
  const lookup = createSiteLookup({ env, fetcher: async () => json(replies[calls++]) });
  assert.equal((await lookup("client", rut, "")).status, 403);
  assert.equal((await lookup("client", "10.000.013-1", "token")).body.error, "invalid_rut");
  for (const token of ["expired", "duplicate", "wrong-host", "wrong-action"]) {
    assert.equal((await lookup("client", rut, token)).body.error, "turnstile_failed");
  }
  assert.equal(calls, replies.length);
});

test("rejects an upstream response for a different RUT", async () => {
  let first = true;
  const lookup = createSiteLookup({ env, fetcher: async () => {
    if (first) { first = false; return json(challenge); }
    return json({ ...record, rut: "10.000.013-K" });
  } });
  assert.equal((await lookup("client", rut, "token")).status, 503);
});

test("preserves the Biller rate limit response", async () => {
  const lookup = createSiteLookup({ env, fetcher: async (url) => (
    String(url) === env.BILLER_SII_EXCHANGE_URL ? new Response(null, { status: 429 }) : json(challenge)
  ) });
  assert.deepEqual(await lookup("client", rut, "token"), { status: 429, body: { error: "rate_limit" } });
});

test("forwards a third-party RUT and returns the matching Biller record", async () => {
  const other = { ...record, rut: "76.833.720-9", name: "Tercero SpA" };
  const lookup = createSiteLookup({ env, fetcher: async (url, options) => {
    if (String(url) !== env.BILLER_SII_EXCHANGE_URL) return json(challenge);
    assert.deepEqual(JSON.parse(options.body), { rut: other.rut });
    return json(other);
  } });
  assert.deepEqual(await lookup("visitor", "768337209", "token"), { status: 200, body: other });
});

test("forwards only recognized Biller diagnostics and a safe request reference", async () => {
  const lookup = createSiteLookup({ env, fetcher: async (url) => (
    String(url) === env.BILLER_SII_EXCHANGE_URL
      ? Response.json({ error: "sii_legal_name_failed", requestId: "trace-123", internal: "never forward" }, { status: 503 })
      : json(challenge)
  ) });
  assert.deepEqual(await lookup("client", rut, "token"), {
    status: 503, body: { error: "sii_legal_name_failed", requestId: "trace-123" },
  });
});

test("returns a verified exchange email even when SII omits the legal name", async () => {
  const expected = { ...record, name: null };
  const omitted = { ...record };
  delete omitted.name;
  for (const upstream of [expected, omitted]) {
    const lookup = createSiteLookup({ env, fetcher: async (url) =>
      json(String(url) === env.BILLER_SII_EXCHANGE_URL ? upstream : challenge)
    });
    assert.deepEqual(await lookup("client", rut, "token"), { status: 200, body: expected });
  }
});
