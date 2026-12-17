import { createPrivateKey, X509Certificate } from "node:crypto";
import { mkdir, readFile, rmdir } from "node:fs/promises";
import { request } from "node:https";
import { isAbsolute, join } from "node:path";
import { validRut } from "./rut.mjs";

const portal = "https://palena.sii.cl/cvc_cgi/dte/";
const menu = portal + "ce_consulta_rut";
const directory = portal + "ce_consulta_e";
const issuerMenu = portal + "ad_empresa1";
const issuer = portal + "ad_empresa2";
const logout = new URL("https://zeusr.sii.cl/cgi_AUT2000/autTermino.cgi");
const login = new URL("https://herculesr.sii.cl/cgi_AUT2000/CAutInicio.cgi?" + menu);

function exchange(url, { fields, identity, cookie, signal }) {
  const body = fields && new URLSearchParams(fields).toString();
  return new Promise((resolve, reject) => {
    const req = request(url, {
      ...identity,
      agent: false,
      method: body ? "POST" : "GET",
      signal,
      headers: {
        "User-Agent": "Mozilla/5.0 Ruka",
        Referer: menu,
        ...(cookie && { Cookie: cookie }),
        ...(body && { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) }),
      },
    }, async (res) => {
      try {
        let bytes = 0;
        const chunks = [];
        for await (const chunk of res) {
          bytes += chunk.length;
          if (bytes > 256 * 1024) throw new Error("SII response too large");
          chunks.push(chunk);
        }
        const encoding = /charset\s*=\s*["']?utf-8/i.test(res.headers["content-type"] ?? "") ? "utf-8" : "windows-1252";
        resolve({ status: res.statusCode, cookies: res.headers["set-cookie"] ?? [], html: new TextDecoder(encoding).decode(Buffer.concat(chunks)) });
      } catch (error) {
        res.destroy();
        reject(error);
      }
    });
    req.on("error", reject);
    req.end(body);
  });
}

const authentication = new Set(["TOKEN", "CSESSIONID"]);
function cookieFields(raw) {
  const [pair, ...parts] = raw.split(/;\s*/);
  const equals = pair.indexOf("=");
  const name = pair.slice(0, equals);
  const value = pair.slice(equals + 1);
  if (equals < 1 || !authentication.has(name) || /[\r\n]/.test(value)) return null;
  const attrs = Object.fromEntries(parts.map((part) => {
    const index = part.indexOf("=");
    return index === -1 ? [part.toLowerCase(), ""] : [part.slice(0, index).toLowerCase(), part.slice(index + 1)];
  }));
  const expired = !value || (attrs["max-age"] !== undefined ? Number(attrs["max-age"]) <= 0 : Date.parse(attrs.expires) <= Date.now());
  return { name, value, attrs, expired };
}

function text(html) {
  const entities = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ", uuml: "ü", deg: "°", ordm: "º", ordf: "ª", ndash: "–", mdash: "—" };
  return html.replace(/<[^>]*>/g, " ").replace(/&(#(?:x[\da-f]+|\d+)|[a-z]+);/gi, (literal, entity) => {
    if (entity[0] === "#") {
      const hex = entity[1].toLowerCase() === "x";
      const value = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      if (value < 1 || value > 0x10ffff) throw new Error("Invalid SII entity");
      return String.fromCodePoint(value);
    }
    const decoded = entities[entity.toLowerCase()];
    if (!decoded) return literal;
    return /^[A-Z]/.test(entity) ? decoded.toUpperCase() : decoded;
  }).replace(/\s+/g, " ").trim();
}

function rows(html) {
  // Match only explicitly closed, leaf rows in the two observed SII forms.
  const clean = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
  return [...clean.matchAll(/<tr\b[^>]*>((?:(?!<\/?tr\b)[\s\S]){0,8192}?)<\/tr\s*>/gi)].flatMap(([, row]) => {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td\s*>/gi)];
    if (cells.length < 2 || cells.length > 3) return [];
    const label = text(cells[0][1]).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s*:\s*$/, "");
    return [[label, cells[1][1]]];
  });
}

function field(entries, labels, optional = false) {
  const matches = entries.filter(([label]) => labels.includes(label));
  if (!matches.length && optional) return null;
  if (matches.length !== 1) throw new Error("SII field absent or ambiguous");
  const value = text(matches[0][1]);
  if (/&[a-z]+;/i.test(value)) throw new Error("Unknown SII entity");
  return value;
}

function identityRows(html, rut) {
  const entries = rows(html);
  if (validRut(field(entries, ["rut", "datos del contribuyente rut"])) !== rut) throw new Error("SII identity mismatch");
  return entries;
}

async function loadIdentity(certFile, keyFile) {
  const [cert, key] = await Promise.all([readFile(certFile), readFile(keyFile)]);
  const x509 = new X509Certificate(cert);
  const now = Date.now();
  if (!x509.checkPrivateKey(createPrivateKey(key)) || Date.parse(x509.validFrom) > now || Date.parse(x509.validTo) <= now) {
    throw new Error("Invalid SII certificate or key");
  }
  return { cert, key };
}

export function createSiiDirectory({ send = exchange, identityFor = loadIdentity, env = process.env } = {}) {
  return async (input) => {
    const rut = validRut(input);
    const { SII_DIRECTORY_CERT_FILE: certFile, SII_DIRECTORY_KEY_FILE: keyFile, SII_DIRECTORY_STATE_DIR = env.STATE_DIRECTORY } = env;
    if (!rut || !certFile || !keyFile || !SII_DIRECTORY_STATE_DIR || !isAbsolute(SII_DIRECTORY_STATE_DIR)) throw new Error("SII directory is not configured");
    const identity = await identityFor(certFile, keyFile);
    const reservation = join(SII_DIRECTORY_STATE_DIR, "sii-directory-session");
    const [number, digit] = rut.replaceAll(".", "").split("-");
    const fields = { RUT_EMP: number, DV_EMP: digit };
    const cookies = new Map();
    const signal = AbortSignal.timeout(9000);
    const cookiesFor = (url) => [...cookies.values()].filter(({ domain, hostOnly, path, expires }) => {
      const domainMatches = url.hostname === domain || (!hostOnly && url.hostname.endsWith(`.${domain}`));
      const pathMatches = url.pathname === path || url.pathname.startsWith(path.endsWith("/") ? path : `${path}/`);
      return domainMatches && pathMatches && expires > Date.now();
    });
    const cookieHeader = (cookies) => cookies.map(({ name, value }) => `${name}=${value}`).join("; ");
    const remember = (headers, url) => {
      for (const raw of headers) {
        const cookie = cookieFields(raw);
        if (!cookie) continue;
        const domain = (cookie.attrs.domain ?? url.hostname).replace(/^\./, "").toLowerCase();
        const path = cookie.attrs.path ?? (url.pathname.slice(0, url.pathname.lastIndexOf("/")) || "/");
        if (domain !== "sii.cl" && domain !== url.hostname) continue;
        if (!path.startsWith("/")) continue;
        const key = `${cookie.name}:${domain}:${path}`;
        if (cookie.expired) cookies.delete(key);
        else {
          const expires = cookie.attrs["max-age"] !== undefined
            ? Date.now() + Number(cookie.attrs["max-age"]) * 1000
            : Date.parse(cookie.attrs.expires);
          cookies.set(key, { ...cookie, domain, hostOnly: cookie.attrs.domain === undefined, path, expires: Number.isNaN(expires) ? Infinity : expires });
        }
      }
    };
    async function read(destination, fields) {
      const url = new URL(destination);
      const response = await send(url, { fields, cookie: cookieHeader(cookiesFor(url)), signal });
      remember(response.cookies, url);
      if (response.status !== 200) throw new Error("SII rejected lookup");
      return response.html;
    }

    // Reservation survives process crashes and atomic site releases.
    await mkdir(reservation, { mode: 0o700 });
    try {
      const session = await send(login, { fields: { referencia: menu }, identity, signal });
      remember(session.cookies, login);
      if (![200, 301, 302, 303].includes(session.status) || !cookiesFor(new URL(menu)).length) throw new Error("SII did not open a certificate session");
      await read(menu);
      const entries = identityRows(await read(directory, { ...fields, ACEPTAR: "Consultar" }), rut);
      const email = field(entries, ["mail de contacto"]) || null;
      let name = field(entries, ["razon social", "nombre o razon social"], true);
      if (!name) {
        const form = await read(issuerMenu);
        if (!/<form\b[^>]*\baction\s*=\s*["']?\/cvc_cgi\/dte\/ad_empresa2(?=["'\s>])/i.test(form)) throw new Error("SII issuer form changed");
        name = field(identityRows(await read(issuer, { ...fields, ACEPTAR: "Ingresar" }), rut), ["razon social", "nombre o razon social"]);
      }
      return { rut, name, email, dteActive: email ? true : null };
    } finally {
      const closing = cookiesFor(logout);
      if (!closing.length) throw new Error("SII session closure could not be established");
      const response = await send(logout, { cookie: cookieHeader(closing), signal: AbortSignal.timeout(3500) });
      const deletion = new Map(response.cookies.map(cookieFields).filter(Boolean).map(({ name, expired }) => [name, expired]));
      if (response.status !== 200 || closing.some(({ name }) => deletion.get(name) !== true)) throw new Error("SII session logout unconfirmed");
      await rmdir(reservation);
    }
  };
}

export const lookupInstitutional = createSiiDirectory();
