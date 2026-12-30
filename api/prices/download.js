/**
 * The CSV of /precios-mayoristas leaves with an address of whoever takes it. In this order: the address can receive
 * mail, Supabase confirms that it kept it, and only then the file goes out. docs/precios-mayoristas.md says how it is installed.
 */
import { Resolver } from "node:dns/promises";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { domainToASCII, fileURLToPath } from "node:url";

const STORE = "https://rmxzryueysmzksmvpwpv.supabase.co/functions/v1/price-download";
const HOUR = 3_600_000;
/** Downloads an hour from the same connection: a kitchen that takes many products fits, a program does not. */
const LIMIT = 40;
const MAX_BODY = 4096;

/** What people write by mistake. Some of these domains exist and take mail that nobody will read. */
const TYPOS = new Map(Object.entries({
  "gmail.com": "gmial.com gmai.com gmal.com gmil.com gamil.com gmaill.com gmali.com gnail.com gemail.com gmail.co gmail.cl gmail.cm gmail.om",
  "hotmail.com": "hotmial.com hotmai.com hotmal.com hotmil.com hotamil.com hotmali.com homail.com hotmail.co hotmail.cm",
  "outlook.com": "outlok.com outloo.com outlock.com outlook.co outlook.cm",
  "yahoo.com": "yaho.com yahooo.com yahoo.co yahoo.cm",
  "icloud.com": "iclod.com icloud.co icoud.com",
}).flatMap(([right, wrong]) => wrong.split(" ").map((domain) => [domain, right])));
/** Mailboxes of a few minutes, by their domain or by the server behind it. The last two hold parked domains. */
const DISPOSABLE = "yopmail.com mailinator.com guerrillamail.com sharklasers.com 10minutemail.com temp-mail.org tempmail.com tempmailo.com mail.tm maildrop.cc getnada.com moakt.com trashmail.com mohmal.com dispostable.com throwawaymail.com emailondeck.com fakeinbox.com mailnesia.com h-email.net above.com".split(" ");

const INVALID = "Ese correo no parece válido. Revísalo y prueba de nuevo.";
const NO_MAIL = "Ese dominio no recibe correos. Revisa lo que va después de la arroba.";
const TEMPORARY = "Ese correo es temporal. Usa uno que revises.";
const BUSY = "Recibimos muchas descargas seguidas desde tu conexión. Prueba de nuevo en una hora.";
const FAILED = "No pudimos completar la descarga. Prueba de nuevo en unos minutos.";

const reply = (status, message, more) => ({ status, body: { message, ...more } });

/** What is wrong with an address, or the address ready to keep. Only the domain leaves the server, to ask who takes its mail. */
async function checkEmail(text, resolveMx) {
  const [, local, written] = /^([^\s@<>()[\]\\,;:"]{1,64})@([^\s@]+\.[^\s@.]{2,})$/.exec(text.trim().toLowerCase()) ?? [];
  const domain = domainToASCII(written ?? "");
  if (!domain || /^\.|\.\.|\.$/.test(local) || local.length + domain.length > 253) return { problem: reply(400, INVALID) };
  const right = TYPOS.get(domain) ?? (domain.endsWith(".con") ? domain.replace(/con$/, "com") : null);
  if (right) return { problem: reply(400, `¿Quisiste escribir ${local}@${right}?`, { suggestion: `${local}@${right}` }) };
  let servers;
  try {
    servers = (await resolveMx(domain)).map(({ exchange }) => exchange.toLowerCase()).filter(Boolean);
  } catch (error) {
    if (!["ENOTFOUND", "ENODATA"].includes(error.code)) throw error;
    servers = [];
  }
  if (!servers.length) return { problem: reply(400, NO_MAIL) };
  if ([domain, ...servers].some((host) => DISPOSABLE.some((name) => host === name || host.endsWith(`.${name}`)))) return { problem: reply(400, TEMPORARY) };
  return { email: `${local}@${domain}` };
}

/** Next to the pages and outside the folder that Nginx serves (scripts/prices/render.mjs). */
const readCsv = async (file) => readFile(path.join(await realpath(fileURLToPath(new URL("../../dist/precios-mayoristas", import.meta.url))), "../csv", `${file}.csv`));

/** `mail` is for the day there is a way to send: with it the file goes to the address, the only full proof that it is real. */
export function createDownload({ env = process.env, fetcher = fetch, resolveMx = (domain) => new Resolver({ timeout: 2500, tries: 2 }).resolveMx(domain), read = readCsv, mail = null, now = Date.now } = {}) {
  const visits = new Map();
  let hour = -1;
  return async (ip, form) => {
    const current = Math.floor(now() / HOUR);
    if (current !== hour) {
      hour = current;
      visits.clear();
    }
    if (visits.size >= 10_000) visits.clear();
    const count = visits.get(ip) ?? 0;
    if (count >= LIMIT) return reply(429, BUSY);
    visits.set(ip, count + 1);

    const [file, page] = [form.get("file") ?? "", form.get("page") ?? ""];
    // The hidden field that only programs fill in.
    if (form.get("website") || !/^(?:mercado\/)?[a-z0-9-]{1,60}$/.test(file) || !/^\/precios-mayoristas(?:\/[a-z0-9-]{1,60}){0,2}$/.test(page)) return reply(400, INVALID);
    try {
      const { email, problem } = await checkEmail(form.get("email") ?? "", resolveMx);
      if (problem) return problem;
      const csv = await read(file);
      const origin = Object.fromEntries(["utm_source", "utm_medium", "utm_campaign"].map((key) => [key, form.get(key)?.slice(0, 100) || null]));
      const response = await fetcher(env.PRICE_DOWNLOADS_URL ?? STORE, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.PRICE_DOWNLOADS_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email, file, page, ...origin }),
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok || (await response.json()).saved !== true) throw new Error(`price-download responds ${response.status}`);
      const name = `precios-${file.replace("/", "-")}.csv`;
      if (!mail) return { status: 200, csv, name };
      await mail({ to: email, name, csv });
      return reply(202, "Te mandamos el archivo a tu correo. Si no lo ves, revisa Promociones o Spam.");
    } catch (error) {
      // Never the address, only what broke.
      console.error("price_download_failed", error.code ?? error.message);
      return reply(503, FAILED);
    }
  };
}

const escape = (text) => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
/** For whoever sends the form without JavaScript: what happened and the way back. */
const plainPage = (message, page) => `<!doctype html><html lang="es-CL"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Descarga de precios | Ruka</title><body style="max-width:36rem;margin:15vh auto;padding:0 20px;background:#070b1f;color:#fff;font:1.125rem/1.6 system-ui"><p>${escape(message)}</p><p><a style="color:#adbaff" href="${/^\/precios-mayoristas[a-z0-9/-]*$/.test(page) ? page : "/precios-mayoristas"}#fuente">Volver a los precios</a></p></body></html>`;

/** A home has a whole /64 of IPv6: it counts as one connection. */
const connection = (ip) => {
  if (!ip.includes(":")) return ip;
  const [head, tail = []] = ip.split("::").map((part) => part.split(":").filter(Boolean));
  return [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill("0"), ...tail].slice(0, 4).join(":");
};

/**
 * Behind Nginx the socket has no address, and what Nginx sees is Cloudflare, shared by many visitors: the visitor is the
 * one Cloudflare names. Whoever reaches the origin directly can write that name, and only gets past the hourly limit.
 */
export const visitor = ({ socket, headers }) => connection(socket.remoteAddress ?? headers["cf-connecting-ip"] ?? headers["x-ruka-client-ip"] ?? "unknown");

const download = createDownload();

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Robots-Tag", "noindex");
  const send = (status, type, body) => {
    response.statusCode = status;
    response.setHeader("Content-Type", `${type}; charset=utf-8`);
    response.end(body);
  };
  // release.sh asks with GET before publishing: 405 means installed, 503 that the key is missing.
  if (!process.env.PRICE_DOWNLOADS_TOKEN) return send(503, "application/json", JSON.stringify({ message: FAILED }));
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return send(405, "application/json", JSON.stringify({ message: "Usa POST" }));
  }
  let text = "";
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    text += String(chunk);
    if (text.length > MAX_BODY) return send(413, "application/json", JSON.stringify({ message: INVALID }));
  }
  const form = new URLSearchParams(text);
  const result = await download(visitor(request), form);
  if (result.csv) {
    response.setHeader("Content-Disposition", `attachment; filename="${result.name}"`);
    return send(200, "text/csv", result.csv);
  }
  if (result.status === 429) response.setHeader("Retry-After", "3600");
  if (request.headers.accept?.includes("text/html")) return send(result.status, "text/html", plainPage(result.body.message, form.get("page") ?? ""));
  return send(result.status, "application/json", JSON.stringify(result.body));
}
