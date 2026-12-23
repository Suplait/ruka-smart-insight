import { createServer } from "node:http";
import { realpath } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const current = process.env.RUKA_CURRENT ?? "/var/www/ruka-smart-insight/current";
const routes = new Map([
  ["/api/tools/sii-exchange-lookup", "tools/sii-exchange-lookup.ts"],
  ["/api/webinar", "webinar.js"],
  ["/webinar", "webinar.js"],
  ["/api/suppliers/search", "suppliers/search.js"],
  ["/api/prices/download", "prices/download.js"],
  ["/api/supplier-poc", "supplier-poc.js"],
]);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    const path = url.pathname.replace(/\/$/, "");
    const preview = /^\/proveedores-poc\/([^/]+)$/.exec(path);
    const file = preview ? "supplier-poc.js" : routes.get(path);
    if (!file) {
      response.writeHead(404, { "Cache-Control": "no-store" }).end();
      return;
    }

    request.query = Object.fromEntries(url.searchParams);
    if (preview) request.query.slug = preview[1];
    response.status = (code) => {
      response.statusCode = code;
      return response;
    };
    response.json = (body) => response.end(JSON.stringify(body));

    const release = await realpath(current);
    const { default: handler } = await import(pathToFileURL(`${release}/api/${file}`));
    await handler(request, response);
  } catch (error) {
    console.error("Azure API handler failed", error.code ?? error.name);
    if (!response.headersSent) response.writeHead(503, { "Cache-Control": "no-store" });
    response.end();
  }
}).listen(process.env.RUKA_SOCKET ?? "/run/ruka-smart-insight/api.sock");
