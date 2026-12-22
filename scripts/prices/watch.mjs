/** Fails when /precios-mayoristas stopped updating. GitHub runs it every weekday (.github/workflows/precios-mayoristas.yml). */
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DAY = 86_400_000;
/** The longest wait without a bulletin is a holiday next to a weekend. */
const MAX_DAYS = 6;

/** What is wrong with estado.json at a moment, or null. */
export function trouble({ revisado, problema, fecha }, now) {
  if (problema) return problema;
  if (!(now - Date.parse(revisado) < 12 * 3_600_000)) return `La actualización diaria no corre desde ${revisado}`;
  if (!(now - Date.parse(fecha) < (MAX_DAYS + 1) * DAY)) return `Los últimos precios son del ${fecha}`;
  return null;
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const response = await fetch("https://www.ruka.ai/precios-mayoristas/estado.json", { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(30_000) });
  const problem = response.ok ? trouble(await response.json(), Date.now()) : `estado.json responde ${response.status}`;
  if (problem) {
    console.error(`::error title=Precios mayoristas::${problem}`);
    process.exit(1);
  }
  console.log("Los precios están al día.");
}
