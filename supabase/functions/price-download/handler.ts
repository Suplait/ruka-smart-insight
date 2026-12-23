import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { record, tokenDigest } from "../_shared/leadValidation.ts";
import { escapeSlack } from "../_shared/leadVisibility.ts";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const channel = "C08DUJ6V2G6";
const columns = ["email", "file", "page", "utm_source", "utm_medium", "utm_campaign"] as const;

/**
 * Keeps who downloaded a CSV of /precios-mayoristas. Only the server of the site calls it (api/prices/download.js), after
 * checking the address, and it hands over the file only when this answers `saved`.
 */
export async function handlePriceDownload(request: Request) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const token = Deno.env.get("PRICE_DOWNLOADS_TOKEN");
  const supplied = request.headers.get("Authorization")?.replace(/^Bearer /, "");
  if (!token || !supplied || await tokenDigest(token) !== await tokenDigest(supplied)) return json({ error: "Unauthorized" }, 401);
  let row: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return json({ error: "Payload too large" }, 413);
    const input = record(JSON.parse(raw));
    row = Object.fromEntries(columns.map(column => [column, input[column] ?? null]));
  } catch { return json({ error: "Invalid request" }, 400); }
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: before } = await db.from("price_downloads").select("id").eq("email", row.email).limit(1);
    const { error } = await db.from("price_downloads").insert(row);
    if (error) throw error;
    // Slack hears about somebody new, not about each file, and never decides whether the address was kept.
    if (before?.length === 0) await tellSlack(row).catch(() => console.error("price_download_notice_failed"));
    return json({ saved: true });
  } catch {
    console.error("price_download_not_saved");
    return json({ error: "Download could not be saved" }, 503);
  }
}

async function tellSlack(row: Record<string, unknown>) {
  const origin = [row.utm_source, row.utm_medium, row.utm_campaign].filter(Boolean).map(value => escapeSlack(value)).join(" · ");
  const response = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("SLACK_BOT_TOKEN")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      channel, unfurl_links: false, unfurl_media: false,
      text: `📥 Alguien nuevo bajó precios mayoristas\n*Correo:* ${escapeSlack(row.email)}\n*Archivo:* <https://www.ruka.ai${escapeSlack(row.page)}|${escapeSlack(row.file)}>\n*Origen:* ${origin || "sin dato"}`,
    }),
    signal: AbortSignal.timeout(3000),
  });
  if ((await response.json()).ok !== true) throw new Error("rejected");
}
