import { createServer } from "node:http";
import pg from "pg";
import { createApi } from "./api.mjs";
import { createDirectoryQuery } from "./query.mjs";

const { IDENTITY_ENDPOINT, IDENTITY_HEADER, AZURE_CLIENT_ID } = process.env;
let access;
async function password() {
  if (!IDENTITY_ENDPOINT) return process.env.PGPASSWORD;
  if (access && access.expiresAt > Date.now() + 60_000) return access.token;
  const url = new URL(IDENTITY_ENDPOINT);
  url.searchParams.set("api-version", "2019-08-01");
  url.searchParams.set("resource", "https://ossrdbms-aad.database.windows.net");
  url.searchParams.set("client_id", AZURE_CLIENT_ID);
  const response = await fetch(url, {
    headers: { "X-IDENTITY-HEADER": IDENTITY_HEADER },
    redirect: "error",
    signal: AbortSignal.timeout(1200),
  });
  if (!response.ok) throw new Error("Managed identity unavailable");
  const value = await response.json();
  access = { token: value.access_token, expiresAt: Number(value.expires_on) * 1000 };
  return access.token;
}
if (IDENTITY_ENDPOINT && (!IDENTITY_HEADER || !AZURE_CLIENT_ID)) throw new Error("Incomplete managed identity configuration");
const pool = new pg.Pool({
  password,
  max: 5,
  min: 1,
  connectionTimeoutMillis: 1300,
  statement_timeout: 1200,
  ...(IDENTITY_ENDPOINT ? { ssl: { rejectUnauthorized: true } } : {}),
});
pool.on("error", () => console.error("Directory connection lost"));
const query = createDirectoryQuery(pool);
const server = createServer(createApi({ pool: { query }, token: process.env.SUPPLIER_API_TOKEN }));
// The platform's TCP readiness probe must wait until PostgreSQL is reachable.
await query("SELECT 1");
server.listen(Number(process.env.PORT ?? 8080), process.env.HOST ?? "0.0.0.0");
process.on("SIGTERM", () => server.close(() => void pool.end()));
