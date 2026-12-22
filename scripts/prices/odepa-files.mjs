import { parseBulletin } from "./odepa.mjs";

/** Downloads from ODEPA. Nothing else on the internet is read, and a redirect is never followed. */
export const BULLETIN = "https://www.odepa.gob.cl/publicaciones/boletines/boletin-diario-de-precios-y-volumenes-de-frutas-en-mercados-mayoristas";
export const WHOLESALE_DATA = "https://datos.odepa.gob.cl/dataset/precios-mayoristas-de-frutas-y-hortalizas";
export const CONSUMER_DATA = "https://datos.odepa.gob.cl/dataset/precios-consumidor";
const HOSTS = new Set(["www.odepa.gob.cl", "datos.odepa.gob.cl"]);
const MB = 1024 * 1024;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(address, seconds) {
  const url = new URL(address);
  if (url.protocol !== "https:" || !HOSTS.has(url.host)) throw new Error(`ODEPA enlaza a otro sitio: ${url.host}`);
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(seconds * 1000) });
      if (response.status === 200) return response;
      await response.body?.cancel();
      throw new Error(`ODEPA respondió ${response.status} en ${url.pathname}`);
    } catch (error) {
      if (attempt === 3) throw error;
      await wait(attempt * 2000);
    }
  }
}

/** The body in pieces, stopping a file far bigger than any ODEPA has published. */
async function* pieces(response, limit) {
  let size = 0;
  for await (const piece of response.body) {
    size += piece.length;
    if (size > limit) throw new Error("ODEPA entregó un archivo demasiado grande");
    yield piece;
  }
}

async function text(address) {
  const parts = [];
  for await (const piece of pieces(await open(address, 60), 5 * MB)) parts.push(piece);
  return Buffer.concat(parts).toString("utf8");
}

/** Address of the bulletin on show. It carries the day in its name, but not always with the same words. */
export async function bulletinAddress() {
  const links = [...(await text(BULLETIN)).matchAll(/href="([^"]+\.xlsx)"/gi)].map((link) => new URL(link[1], BULLETIN).href);
  if (!links.length) throw new Error("La página de ODEPA no trae el boletín");
  return links[0];
}

export async function downloadBulletin(address) {
  const parts = [];
  for await (const piece of pieces(await open(address, 90), 5 * MB)) parts.push(piece);
  return parseBulletin(Buffer.concat(parts));
}

/** The open data of one year, as a stream: about 41 MB of wholesale prices and 59 MB of consumer prices. */
export async function yearlyFile(dataset, year) {
  const link = [...(await text(dataset)).matchAll(/href="([^"]+\.csv)"/gi)].map((found) => found[1]).find((address) => address.endsWith(`_${year}.csv`));
  return link ? pieces(await open(new URL(link, dataset).href, 900), 200 * MB) : null;
}
