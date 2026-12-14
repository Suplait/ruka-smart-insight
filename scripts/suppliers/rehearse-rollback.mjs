import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { promisify } from "node:util";
import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { JSDOM } from "jsdom";

const [baseline, candidate] = process.argv.slice(2);
assert.ok(baseline && candidate, "Pass baseline and candidate dist directories");
const routes = ["proveedores", "proveedores/pagina/2", "proveedores/colun", "proveedores/bidfood-chile"];
const file = (root, route) => path.join(root, route, "index.html");
const fingerprinted = new Set();
const missingFromCandidate = new Set();
for (const route of routes) {
  for (const root of [baseline, candidate]) {
    const dom = new JSDOM(await readFile(file(root, route), "utf8"));
    try {
      const doc = dom.window.document;
      assert.equal(doc.querySelector('link[rel="canonical"]').href, `https://www.ruka.ai/${route}`);
      const assets = [...doc.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="modulepreload"]')]
        .map((tag) => tag.getAttribute("src") ?? tag.getAttribute("href"))
        .filter((asset) => asset.startsWith("/assets/"));
      assert.ok(assets.some(asset => asset.endsWith(".js")));
      for (const asset of assets) {
        await access(path.join(root, asset));
        if (root === baseline) {
          fingerprinted.add(asset);
          try {
            await access(path.join(candidate, asset));
          } catch (error) {
            if (error.code !== "ENOENT") throw error;
            missingFromCandidate.add(asset);
          }
        }
      }
    } finally {
      dom.window.close();
    }
  }
}
const baselineAssets = await readdir(path.join(baseline, "supplier-data"));
const candidateAssets = await readdir(path.join(candidate, "supplier-data"));
assert.ok(baselineAssets.some(name => /^search-.+\.json$/.test(name)));
assert.ok(!candidateAssets.some(name => /^search-.+\.json$/.test(name)));
const assertSame = async (relative) => {
  const old = await readFile(path.join(baseline, relative));
  const current = await readFile(path.join(candidate, relative));
  assert.ok(old.equals(current), `Mismatch: ${relative}`);
};
const profiles = JSON.parse(await readFile("config/supplier-profiles.json", "utf8"));
for (const { slug } of profiles) await assertSame(`supplier-data/${slug}.json`);
let current = candidate;
const origin = "http://127.0.0.1:4173";
const server = createServer(async (request, response) => {
  const route = request.url;
  const id = /^\/proveedores(?:\/(?:[a-z0-9-]+|pagina\/[1-9][0-9]*))?$/.test(route)
    ? `${route}/index.html` : route;
  if (id === route && !/^\/assets\/[a-zA-Z0-9_.-]+$/.test(id) &&
      !/^\/supplier-data\/[a-z0-9-]+\.json$/.test(id)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(path.join(current, id));
    response.writeHead(200).end(content);
  } catch (error) {
    response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
});
server.listen(4173, "127.0.0.1");
await once(server, "listening");
try {
  const probe = async (target, status) => {
    const response = await fetch(origin + target, { signal: AbortSignal.timeout(3000) });
    assert.equal(response.status, status, target);
    return response.text();
  };
  const { stdout } = await promisify(execFile)(process.execPath, ["scripts/suppliers/measure-release.mjs", "html"], {
    env: { ...process.env, DIRECTORY_QA_ORIGIN: origin },
  });
  process.stdout.write(stdout);
  const retiredShard = "/supplier-data/" + baselineAssets.find(name => /^search-.+\.json$/.test(name));
  await probe(retiredShard, 404);
  for (const asset of missingFromCandidate) await probe(asset, 404);
  current = baseline;
  for (const route of routes) assert.equal(await probe("/" + route, 200), await readFile(file(baseline, route), "utf8"));
  for (const asset of fingerprinted) await probe(asset, 200);
  await probe(retiredShard, 200);
  current = candidate;
  for (const route of routes) assert.equal(await probe("/" + route, 200), await readFile(file(candidate, route), "utf8"));
  await probe(retiredShard, 404);
} finally {
  await new Promise((resolve) => server.close(resolve));
}
console.log(JSON.stringify({
  routes: routes.length, unchangedProfiles: profiles.length,
  baselineAssetsReferenced: fingerprinted.size,
  baselineAssetsAbsentInCandidate: [...missingFromCandidate].sort(),
  rollbackRequiresMatchedDeployment: missingFromCandidate.size > 0,
}));
