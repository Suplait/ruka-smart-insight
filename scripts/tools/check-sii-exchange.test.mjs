import assert from "node:assert/strict";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createSiiDirectory } from "../../services/sii-exchange/sii.mjs";
import { createLookup } from "../../services/sii-exchange/lookup.mjs";

const rut = "77.525.124-7";
const row = (name, value) => `<tr><td>${name}</td><td>${value}</td></tr>`;
const record = (id, email) => `<table>${row("Rut", id)}${row("Mail de contacto", email)}</table>`;
const grant = "TOKEN=session-fixture; Domain=.sii.cl; Path=/; Secure";
const deletion = "TOKEN=; Max-Age=0; Path=/";

async function setup(t, { directory = record(rut, "xml@example.test"), logout = [deletion], pauseLogin, menuCookies = [] } = {}) {
  const state = await mkdtemp(join(tmpdir(), "sii-directory-"));
  t.after(() => rm(state, { recursive: true, force: true }));
  const pair = join(state, "fixture");
  const calls = [];
  const lookup = createSiiDirectory({
    env: { SII_DIRECTORY_STATE_DIR: state, SII_DIRECTORY_CERT_FILE: pair, SII_DIRECTORY_KEY_FILE: pair },
    identityFor: async () => ({ cert: "fixture", key: "fixture" }),
    send: async (url, options) => {
      calls.push({ url, ...options });
      if (url.hostname === "herculesr.sii.cl") {
        await pauseLogin?.();
        return { status: 302, cookies: [grant], html: "" };
      }
      if (url.hostname === "zeusr.sii.cl") return { status: 200, cookies: logout, html: "" };
      const html = {
        ce_consulta_rut: "",
        ce_consulta_e: directory,
        ad_empresa1: '<form action="/cvc_cgi/dte/ad_empresa2"></form>',
        ad_empresa2: `<table>${row("Datos del contribuyente RUT", rut)}${row("Raz&oacute;n Social", "EMPRESA &amp; COMPAÑÍA")}</table>`,
      }[url.pathname.split("/").at(-1)];
      return { status: 200, cookies: url.pathname.endsWith("ce_consulta_rut") ? menuCookies : [], html };
    },
  });
  return { lookup, calls, reservation: join(state, "sii-directory-session") };
}

test("uses the official certificate session, both RUT forms and confirmed logout, then serves cache", async (t) => {
  const { lookup, calls, reservation } = await setup(t);
  const service = createLookup({ upstream: lookup });
  const result = await service("first", rut);
  assert.equal(result.status, 200);
  assert.deepEqual({ ...result.body, checkedAt: undefined }, {
    rut, name: "EMPRESA & COMPAÑÍA", email: "xml@example.test", dteActive: true, checkedAt: undefined,
  });
  assert.deepEqual(calls.map(({ url }) => url.pathname.split("/").at(-1)), [
    "CAutInicio.cgi", "ce_consulta_rut", "ce_consulta_e", "ad_empresa1", "ad_empresa2", "autTermino.cgi",
  ]);
  assert.ok(calls[0].identity.cert);
  assert.ok(calls.slice(1).every(({ identity, cookie }) => !identity && cookie === "TOKEN=session-fixture"));
  assert.deepEqual(calls[2].fields, { RUT_EMP: "77525124", DV_EMP: "7", ACEPTAR: "Consultar" });
  assert.deepEqual(calls[4].fields, { RUT_EMP: "77525124", DV_EMP: "7", ACEPTAR: "Ingresar" });
  await assert.rejects(stat(reservation), { code: "ENOENT" });
  assert.deepEqual(await service("second", rut), result);
  assert.equal(calls.length, 6);
});

test("preserves an empty mailbox without claiming the taxpayer is disabled", async (t) => {
  const { lookup } = await setup(t, { directory: record(rut, "") });
  const result = await lookup(rut);
  assert.equal(result.email, null);
  assert.equal(result.dteActive, null);
});

test("rejects a mismatched RUT and still closes the session", async (t) => {
  const { lookup, calls, reservation } = await setup(t, { directory: record("1-9", "other@example.test") });
  await assert.rejects(lookup(rut), /identity mismatch/);
  assert.equal(calls.at(-1).url.hostname, "zeusr.sii.cl");
  await assert.rejects(stat(reservation), { code: "ENOENT" });
});

test("holds the durable reservation if logout is unconfirmed", async (t) => {
  const { lookup, calls, reservation } = await setup(t, { logout: [] });
  await assert.rejects(lookup(rut), /logout unconfirmed/);
  assert.ok((await stat(reservation)).isDirectory());
  const count = calls.length;
  await assert.rejects(lookup(rut), { code: "EEXIST" });
  assert.equal(calls.length, count);
});


test("rejects parallel sessions and keeps a host-only cookie scoped to Palena", async (t) => {
  const gate = Promise.withResolvers();
  const opened = Promise.withResolvers();
  const { lookup, calls } = await setup(t, {
    pauseLogin: () => { opened.resolve(); return gate.promise; },
    menuCookies: ["CSESSIONID=palena-only; Path=/; Secure", "TOKEN=untrusted; Domain=example.test; Path=/"],
  });
  const first = lookup(rut);
  await opened.promise;
  try {
    await assert.rejects(lookup(rut), { code: "EEXIST" });
  } finally {
    gate.resolve();
  }
  await first;
  assert.equal(calls[2].cookie, "TOKEN=session-fixture; CSESSIONID=palena-only");
  assert.equal(calls.at(-1).cookie, "TOKEN=session-fixture");
});
