import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { prepareExpansion } from "./expansion.mjs";
import { runSql } from "./psql.mjs";

const webhook = process.env.SLACK_LANDING_FICHAS_WEBHOOK_URL ?? "";
const hook = URL.canParse(webhook) ? new URL(webhook) : null;
if (hook?.origin !== "https://hooks.slack.com" || !/^\/services\/[A-Z0-9]+\/[A-Z0-9]+\/[A-Za-z0-9]+$/.test(hook.pathname) ||
    hook.search || hook.hash || hook.username || hook.password) {
  throw new Error("Configure the incoming webhook for #ruka-landing-fichas");
}
async function notify(text, context) {
  try {
    const response = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error();
    return true;
  } catch {
    console.error("Slack notification failed", context);
    return false;
  }
}
const [, , file, digest] = process.argv;
if (file === "--weekly-summary") {
  const [activated, pending] = runSql(`
WITH period AS (
  SELECT date_trunc('week', now() AT TIME ZONE 'America/Santiago') AS ends
)
SELECT coalesce(sum(b.candidate_count) FILTER (
  WHERE p.active AND p.published_at >= ((ends - interval '1 week') AT TIME ZONE 'America/Santiago')
    AND p.published_at < (ends AT TIME ZONE 'America/Santiago')
), 0), count(*) FILTER (WHERE p.batch_id IS NULL)
FROM directory.expansion_batches b LEFT JOIN directory.expansion_publications p ON b.id = p.batch_id
CROSS JOIN period;
`).trim().split("|");
  const sent = await notify(`Landing · resumen semanal · ${activated} altas activas publicadas la semana anterior y ${pending} lotes en staging.`, "weekly summary");
  if (!sent) process.exitCode = 1;
} else {
  await processBatch();
}

async function processBatch() {
  if (!file || !digest) throw new Error("Pass the approved expansion and its SHA-256");
  const batch = prepareExpansion(await readFile(file), digest);
  function run(script, ...args) {
    return execFileSync(process.execPath, [fileURLToPath(new URL(script, import.meta.url)), file, digest, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
      timeout: 30 * 60_000,
    });
  }

  let stage = "preparación PostgreSQL";
  let result;
  try {
    run("expansion.mjs", "--stage");
    stage = "verificación pública y activación";
    result = JSON.parse(run("activate-expansion.mjs"));
  } catch {
    await notify(`Landing · lote ${batch.id} · error en ${stage}. Revisar el registro del runner antes de reintentar.`, batch.id);
    throw new Error(`Failed to process expansion ${batch.id}`);
  }

  console.log(JSON.stringify(result));
  if (result.activated > 0) {
    await notify(`Landing · lote ${batch.id} · ${result.activated} fichas activadas tras verificar HTML, JSON y sitemap.`, batch.id);
  }
}
