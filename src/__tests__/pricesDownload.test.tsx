// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import handler, { createDownload, visitor } from "../../api/prices/download.js";

/** The CSV of prices goes out only after the address is checked and kept. Nothing here leaves the computer. */
const CSV = "\ufefffecha;mercado\r\n2026-12-22;Talca\r\n";
const servers: Record<string, string[]> = { "local.example": ["mail.local.example"], "gmail.com": ["alt1.gmail-smtp-in.l.google.com"], "null.example": [""], "prestado.example": ["mx.yopmail.com"], "yopmail.com": ["smtp.yopmail.com"], "xn--andu-fqa.example": ["mail.nic.cl"] };
const resolveMx = async (domain: string) => {
  if (domain === "lento.example") throw Object.assign(new Error("timeout"), { code: "ETIMEOUT" });
  if (!servers[domain]) throw Object.assign(new Error("not found"), { code: "ENOTFOUND" });
  return servers[domain].map((exchange) => ({ exchange, priority: 1 }));
};
type Options = NonNullable<Parameters<typeof createDownload>[0]>;
function door({ answer = async () => Response.json({ saved: true }), ...more }: { answer?: () => Promise<Response> } & Partial<Options> = {}) {
  const fetcher = vi.fn((_address: string, _init: RequestInit) => answer());
  const read = vi.fn(async (_file: string) => CSV);
  const ask = createDownload({ env: { PRICE_DOWNLOADS_TOKEN: "test-token" }, fetcher, resolveMx, read, ...more } as Options);
  return { fetcher, read, ask: (email: string, extra: Record<string, string> = {}, ip = "1.1.1.1") => ask(ip, new URLSearchParams({ email, file: "mercado/talca", page: "/precios-mayoristas/mercado/talca", website: "", ...extra })) };
}

describe("the CSV in exchange for an address", () => {
  it("keeps who took what and from where, and then hands over the file", async () => {
    const { ask, fetcher, read } = door();
    expect(await ask(" Ana@Local.example ", { utm_source: "google", utm_medium: "organic" })).toEqual({ status: 200, csv: CSV, name: "precios-mercado-talca.csv" });
    const [address, init] = fetcher.mock.calls[0];
    expect(address).toBe("https://rmxzryueysmzksmvpwpv.supabase.co/functions/v1/price-download");
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer test-token");
    expect(JSON.parse(String(init.body))).toEqual({ email: "ana@local.example", file: "mercado/talca", page: "/precios-mayoristas/mercado/talca", utm_source: "google", utm_medium: "organic", utm_campaign: null });
    expect(read).toHaveBeenCalledWith("mercado/talca");
  });

  it("takes an address whose domain has an ñ", async () => {
    const { ask, fetcher } = door();
    expect(await ask("ana@ñandu.example")).toMatchObject({ status: 200 });
    expect(JSON.parse(String(fetcher.mock.calls[0][1].body)).email).toBe("ana@xn--andu-fqa.example");
  });

  it("stops an address that cannot be real, without keeping it", async () => {
    const { ask, fetcher, read } = door();
    for (const email of ["", "ana", "ana@", "ana@local", "@local.example", "a na@local.example", "ana..b@local.example", ".ana@local.example", "ana@local.example@local.example", `${"a".repeat(65)}@local.example`]) expect(await ask(email), email).toMatchObject({ status: 400, body: { message: expect.stringMatching(/no parece válido/) } });
    for (const email of ["ana@no-existe.example", "ana@null.example"]) expect(await ask(email), email).toMatchObject({ status: 400, body: { message: expect.stringMatching(/no recibe correos/) } });
    for (const email of ["ana@yopmail.com", "ana@prestado.example"]) expect(await ask(email), email).toMatchObject({ status: 400, body: { message: expect.stringMatching(/temporal/) } });
    expect(await ask("ana@local.example", { website: "x" })).toMatchObject({ status: 400 });
    expect(fetcher).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  });

  it("offers the right spelling of a common domain", async () => {
    const { ask } = door();
    expect(await ask("prueba-ruka@gmial.com")).toMatchObject({ status: 400, body: { message: "¿Quisiste escribir prueba-ruka@gmail.com?", suggestion: "prueba-ruka@gmail.com" } });
    expect(await ask("ana@example.con")).toMatchObject({ body: { suggestion: "ana@example.com" } });
    expect(await ask("prueba-ruka@gmail.com")).toMatchObject({ status: 200 });
  });

  it("does not hand over the file when the address could not be kept", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const failures = [async () => new Response("{}", { status: 503 }), async () => Response.json({ saved: false }), async () => new Response("<html>"), () => Promise.reject(new TypeError("fetch failed"))];
    for (const answer of failures) {
      const result = await door({ answer }).ask("ana@local.example");
      expect(result).toEqual({ status: 503, body: { message: "No pudimos completar la descarga. Prueba de nuevo en unos minutos." } });
    }
    // Neither is an address refused because our own lookup failed, nor kept when there is no file to give.
    expect(await door().ask("ana@lento.example")).toMatchObject({ status: 503 });
    const { ask, fetcher } = door({ read: async () => { throw Object.assign(new Error("gone"), { code: "ENOENT" }); } });
    expect(await ask("ana@local.example")).toMatchObject({ status: 503 });
    expect(fetcher).not.toHaveBeenCalled();
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("ana@");
    vi.restoreAllMocks();
  });

  it("only reads the files of the section", async () => {
    const { ask, read } = door();
    for (const file of ["../datos/estado", "mercado/../../datos/estado", "/etc/passwd", "papa.csv", "", "Papa"]) expect(await ask("ana@local.example", { file }), file).toMatchObject({ status: 400 });
    for (const page of ["https://malo.example", "//malo.example", "/precios-mayoristas/<b>", ""]) expect(await ask("ana@local.example", { page }), page).toMatchObject({ status: 400 });
    expect(read).not.toHaveBeenCalled();
  });

  it("limits each connection by the hour", async () => {
    let time = Date.parse("2026-12-23T12:00:00Z");
    const { ask } = door({ now: () => time });
    for (let index = 0; index < 40; index += 1) expect((await ask("ana@local.example")).status).toBe(200);
    expect(await ask("ana@local.example")).toMatchObject({ status: 429, body: { message: expect.stringMatching(/en una hora/) } });
    expect((await ask("ana@local.example", {}, "2.2.2.2")).status).toBe(200);
    time += 3_600_000;
    expect((await ask("ana@local.example")).status).toBe(200);
  });

  it("sends the file by mail the day there is a way, and gives it to nobody else", async () => {
    const mail = vi.fn(async () => {});
    const result = await door({ mail } as never).ask("ana@local.example");
    expect(result).toMatchObject({ status: 202, body: { message: expect.stringMatching(/a tu correo/) } });
    expect(result).not.toHaveProperty("csv");
    expect(mail).toHaveBeenCalledWith({ to: "ana@local.example", name: "precios-mercado-talca.csv", csv: CSV });
  });
});

describe("its address on the server", () => {
  async function visit({ method = "POST", accept = "application/json", body = "", key = "test-token" }) {
    vi.stubEnv("PRICE_DOWNLOADS_TOKEN", key);
    const headers: Record<string, string> = {};
    const response = { statusCode: 200, body: "", setHeader: (name: string, value: string) => { headers[name.toLowerCase()] = value; }, end(text: string) { this.body = text; } };
    await handler({ method, headers: { accept }, socket: { remoteAddress: "127.0.0.1" }, async *iterator() { yield Buffer.from(body); } }, response);
    vi.unstubAllEnvs();
    return { status: response.statusCode, headers, body: response.body };
  }

  it("says whether it is installed, which release.sh asks before publishing", async () => {
    expect(await visit({ method: "GET", key: "" })).toMatchObject({ status: 503 });
    expect(await visit({ method: "GET" })).toMatchObject({ status: 405, headers: { allow: "POST", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  });

  it("counts the visitor that Cloudflare names, not Cloudflare", () => {
    const behind = (headers: Record<string, string>) => visitor({ socket: {}, headers } as never);
    expect(behind({ "cf-connecting-ip": "200.1.1.1", "x-ruka-client-ip": "172.68.0.1" })).toBe("200.1.1.1");
    expect(behind({ "x-ruka-client-ip": "172.68.0.1" })).toBe("172.68.0.1");
    expect(behind({ "cf-connecting-ip": "2001:db8:1:1::1" })).toBe(behind({ "cf-connecting-ip": "2001:db8:1:1:a:b:c:d" }));
    expect(behind({ "cf-connecting-ip": "2001:db8:1:1::1" })).not.toBe(behind({ "cf-connecting-ip": "2001:db8:1:2::1" }));
    expect(visitor({ socket: { remoteAddress: "127.0.0.1" }, headers: { "cf-connecting-ip": "200.1.1.1" } } as never)).toBe("127.0.0.1");
  });

  it("answers with a page to a form sent without JavaScript", async () => {
    const body = "email=ana&file=papa&page=/precios-mayoristas/papa";
    const page = await visit({ accept: "text/html,application/xhtml+xml", body });
    expect(page).toMatchObject({ status: 400, headers: { "content-type": "text/html; charset=utf-8" } });
    expect(page.body).toContain("Ese correo no parece válido");
    expect(page.body).toContain('href="/precios-mayoristas/papa#fuente"');
    expect((await visit({ accept: "text/html", body: 'email=ana&file=papa&page=/x"><script>' })).body).toContain('href="/precios-mayoristas#fuente"');
    expect(JSON.parse((await visit({ body })).body).message).toMatch(/no parece válido/);
    expect((await visit({ body: "x".repeat(5000) })).status).toBe(413);
  });
});
