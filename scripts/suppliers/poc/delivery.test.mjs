import assert from "node:assert/strict";
import { test } from "node:test";
import { createDelivery } from "./delivery.mjs";

const profile = { slug: "one" };
const active = { slug: "one", state: "active", revision: "approved" };

test("serves only the active revision, uses bounded stale HTML and drops withdrawn entries", async () => {
  let time = 0;
  let upstream = active;
  const serve = createDelivery({
    records: [{ profile, revision: active.revision }],
    render: () => "<h1>One</h1>",
    now: () => time,
    lookup: async () => {
      if (!upstream) throw new Error("timeout");
      return upstream;
    },
  });
  assert.equal((await serve("absent")).status, 404);
  upstream = null;
  assert.equal((await serve("one")).status, 503);
  upstream = { ...active, revision: "unreviewed" };
  assert.equal((await serve("one")).status, 503);
  upstream = active;
  const fresh = await serve("one");
  assert.equal(fresh.status, 200);
  assert.match(fresh.cdn, /s-maxage=30, stale-while-revalidate=90/);

  upstream = null;
  time = 119_999;
  const stale = await serve("one");
  assert.equal(stale.delivery, "stale");
  assert.equal(stale.html, fresh.html);
  assert.equal(stale.cdn, undefined);
  time++;
  assert.equal((await serve("one")).status, 503);

  upstream = active;
  assert.equal((await serve("one")).status, 200);
  upstream = { slug: "one", state: "withdrawn" };
  assert.equal((await serve("one")).status, 410);
  upstream = null;
  assert.equal((await serve("one")).status, 503);
});

test("an in-flight response cannot restore a withdrawn instance cache", async () => {
  let release;
  let result = new Promise(resolve => { release = resolve; });
  const serve = createDelivery({
    records: [{ profile, revision: active.revision }],
    render: () => "<h1>One</h1>",
    lookup: () => result,
  });
  const older = serve("one");
  result = Promise.resolve({ slug: "one", state: "withdrawn" });
  assert.equal((await serve("one")).status, 410);
  release(active);
  assert.equal((await older).status, 410);
  result = null;
  assert.equal((await serve("one")).status, 503);
});
