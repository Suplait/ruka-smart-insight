import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadArtifacts } from "./artifacts.mjs";

const { records, render } = await loadArtifacts();
const directory = await mkdtemp(join(tmpdir(), "ruka-poc-comparison-"));
try {
  const start = performance.now();
  const live = records.map(({ profile }) => render(profile));
  const renderMs = performance.now() - start;
  const writeStart = performance.now();
  await Promise.all(live.map((html, index) => writeFile(join(directory, `${index}.html`), html)));
  const writeMs = performance.now() - writeStart;
  const readStart = performance.now();
  const incremental = [];
  for (const index of live.keys()) incremental.push(await readFile(join(directory, `${index}.html`), "utf8"));
  const readMs = performance.now() - readStart;
  assert.deepEqual(live, incremental);
  const updateStart = performance.now();
  await writeFile(join(directory, "0.html"), render(records[0].profile));
  const oneRefreshMs = performance.now() - updateStart;
  console.log(JSON.stringify({
    profiles: records.length,
    renderMs,
    writeMs,
    readMs,
    oneRefreshMs,
    bytes: live.reduce((total, html) => total + Buffer.byteLength(html), 0),
  }));
} finally {
  await rm(directory, { recursive: true });
}
