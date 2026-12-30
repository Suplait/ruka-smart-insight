import { handlePriceDownload } from "../functions/price-download/handler.ts";

const assert = (condition: unknown, message: string) => { if (!condition) throw new Error(message); };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const row = { email: "qa@example.invalid", file: "mercado/talca", page: "/precios-mayoristas/mercado/talca", utm_source: "google", utm_medium: "organic", utm_campaign: null };
type Call = { host: string; method: string; body: Record<string, unknown> };

async function fixture(options: { known?: boolean; insertError?: boolean; slackThrows?: boolean }, test: (calls: Call[]) => Promise<void>) {
  const env = { SUPABASE_URL: "https://database.example.invalid", SUPABASE_SERVICE_ROLE_KEY: "local-test-key", SLACK_BOT_TOKEN: "local-test-slack", PRICE_DOWNLOADS_TOKEN: "local-download-token" };
  const before = Object.fromEntries(Object.keys(env).map(key => [key, Deno.env.get(key)]));
  const originalFetch = globalThis.fetch;
  const calls: Call[] = [];
  for (const [key, value] of Object.entries(env)) Deno.env.set(key, value);
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const method = init?.method ?? "GET";
    calls.push({ host: url.host, method, body: typeof init?.body === "string" ? JSON.parse(init.body) : {} });
    if (url.origin === "https://slack.com") {
      if (options.slackThrows) throw new Error("timeout");
      return json({ ok: true });
    }
    assert(url.origin === "https://database.example.invalid" && url.pathname === "/rest/v1/price_downloads", "Only the table of downloads");
    if (method === "GET") return json(options.known ? [{ id: 1 }] : []);
    return options.insertError ? json({ message: "fixture failure" }, 500) : new Response(null, { status: 201 });
  };
  try { await test(calls); } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(before)) { if (value === undefined) Deno.env.delete(key); else Deno.env.set(key, value); }
  }
}
const request = (body: unknown = row, token = "local-download-token") => new Request("https://local.example/price-download", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });

Deno.test("keeps the download and tells Slack about somebody new, without calling the channel", () => fixture({}, async calls => {
  const response = await handlePriceDownload(request({ ...row, id: 7, created_at: "2020-01-01" }));
  assert(response.status === 200 && (await response.json()).saved === true, "Saved");
  const insert = calls.find(call => call.method === "POST" && call.host === "database.example.invalid");
  assert(JSON.stringify(insert?.body) === JSON.stringify(row), "Only the known columns are written");
  const notice = calls.find(call => call.host === "slack.com");
  assert(String(notice?.body.text).includes("qa@example.invalid") && String(notice?.body.text).includes("google · organic"), "Who and from where");
  assert(!String(notice?.body.text).includes("<!"), "Nobody is paged");
}));

Deno.test("another file of the same person is kept in silence", () => fixture({ known: true }, async calls => {
  assert((await handlePriceDownload(request())).status === 200, "Saved");
  assert(!calls.some(call => call.host === "slack.com"), "No second notice");
}));

Deno.test("never says saved when the database refused", () => fixture({ insertError: true }, async calls => {
  const response = await handlePriceDownload(request());
  assert(response.status === 503 && !(await response.json()).saved, "The failure is visible");
  assert(!calls.some(call => call.host === "slack.com"), "No notice without a record");
}));

Deno.test("a failure of Slack does not lose the download", () => fixture({ slackThrows: true }, async () => {
  assert((await (await handlePriceDownload(request())).json()).saved === true, "Saved");
}));

Deno.test("only the server of the site can write", () => fixture({}, async calls => {
  assert((await handlePriceDownload(request(row, "otro"))).status === 401, "Wrong key");
  assert((await handlePriceDownload(new Request("https://local.example/price-download", { method: "POST" }))).status === 401, "No key");
  assert((await handlePriceDownload(new Request("https://local.example/price-download"))).status === 405, "Only POST");
  Deno.env.delete("PRICE_DOWNLOADS_TOKEN");
  assert((await handlePriceDownload(request(row, "undefined"))).status === 401, "Closed until it is configured");
  Deno.env.set("PRICE_DOWNLOADS_TOKEN", "local-download-token");
  assert((await handlePriceDownload(request([]))).status === 400, "Invalid body");
  assert(calls.length === 0, "Nothing leaves");
}));
