import assert from "node:assert/strict";
import { Readable } from "node:stream";
import test from "node:test";
import { cells, changes, median, parseLine, price, products, publicCsv, references, rows, summarize } from "./compute.mjs";

test("reads ODEPA's quoted rows, decimal commas and byte order mark", async () => {
  assert.deepEqual(parseLine('"a, b","c ""d""",e'), ["a, b", 'c "d"', "e"]);
  assert.equal(price("16342,1052"), 16342.1052);
  assert.equal(price("1.250,5"), 1250.5);
  assert.equal(price("2090"), 2090);
  for (const bad of ["", "0", "-5", "s/i", undefined]) assert.equal(price(bad), null);
  const read = [];
  for await (const row of rows(Readable.from(['\uFEFF"Fecha","Producto"\n"2026-12-01","Limón"\n\n']))) read.push(row);
  assert.deepEqual(read, [{ Fecha: "2026-12-01", Producto: "Limón" }]);
});

test("compares a price only with itself and needs three observations each year", () => {
  const day = (Mercado, value) => ({ Mercado, "Precio promedio": String(value) });
  const key = (r) => [r.Mercado];
  const before = cells([day("A", 100), day("A", 100), day("A", 100), day("B", 50), day("B", 50), day("C", 9), day("C", 9), day("C", 9)], key);
  const after = cells([day("A", 150), day("A", 200), day("A", 250), day("B", 500), day("B", 500), day("B", 500), day("D", 1), day("D", 1), day("D", 1)], key);
  assert.deepEqual(changes(before, after), [{ key: ["A"], before: 100, after: 200, change: 1 }]);
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

const wholesaleRow = (product, value, extra = {}) => ({ Producto: product, Mercado: "Mercado Mayorista Lo Valledor de Santiago", "Variedad / Tipo": "Asterix", Calidad: "Primera", "Unidad de comercializacion": "$/caja", "Precio promedio": String(value), ...extra });
const consumerRow = (product, type, value) => ({ Producto: product, Unidad: "$/kilo", "Tipo de punto monitoreo": type, "ID region": "13", "Precio promedio": String(value) });
const thrice = (row) => [row, row, row];
function sample(factor) {
  const wholesale = Object.keys(products).flatMap((name, i) => thrice(wholesaleRow(name, 1000 * (factor === 1 ? 1 : 1 + i / 10))));
  for (const item of references) {
    const unit = item.unit instanceof RegExp ? { "18 kilos": "$/caja 18 kilos", "paquete 20 unidades": "$/paquete 20 unidades" }[item.unit.source] : item.unit;
    wholesale.push(...thrice(wholesaleRow(item.product, 2000 * factor, { "Variedad / Tipo": item.variety ?? "Nueva", Calidad: item.quality, "Unidad de comercializacion": unit })));
  }
  const consumer = ["Tomate|Larga vida|Primera", "Papa|Asterix|Primera"].flatMap((name) => ["Supermercado", "Feria libre"].flatMap((type) => thrice(consumerRow(name, type, 1000 * factor))));
  return { wholesale, consumer };
}
const input = (a, b) => ({ wholesale: { before: a.wholesale, after: b.wholesale }, consumer: { before: a.consumer, after: b.consumer }, from: "11-23", to: "2026-12-18" });

test("ranks every product, keeps the same dates of both years and exports the public table", () => {
  const result = summarize(input(sample(1), sample(1.5)));
  assert.equal(result.ranking.length, Object.keys(products).length);
  assert.deepEqual(result.ranking.map((item) => item.change), result.ranking.map((item) => item.change).toSorted((a, b) => b - a));
  assert.deepEqual(result.period, { from: "2026-11-23", to: "2026-12-18", previousFrom: "2025-11-23", previousTo: "2025-12-18" });
  assert.deepEqual(result.pesos.map(({ before, after, change }) => [before, after, change]), [[2000, 3000, 50], [2000, 3000, 50], [2000, 3000, 50]]);
  assert.equal(result.channels[0].supermarket, 50);
  assert.equal(publicCsv(result).trim().split("\n").length, result.ranking.length + 1);
});

test("stops instead of publishing a product without comparable prices", () => {
  const before = sample(1), after = sample(1.5);
  after.wholesale = after.wholesale.filter((row) => row.Producto !== "Ajo");
  assert.throws(() => summarize(input(before, after)), /Sin precios comparables para Ajo/);
  assert.throws(() => summarize(input(before, { ...sample(1.5), consumer: [] })), /Sin precios de Supermercado/);
});
