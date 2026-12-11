import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { runSql } from "./psql.mjs";

const [, , file, digest] = process.argv;
if (!file || !digest) throw new Error("Pass the approved package for the batch to withdraw");
const bytes = await readFile(file);
const releaseSha256 = createHash("sha256").update(bytes).digest("hex");
const { id } = JSON.parse(bytes);
if (digest !== releaseSha256 || typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
  throw new Error("Withdrawal requires the exact previously approved batch");
}
const count = runSql(`BEGIN;
SELECT pg_advisory_xact_lock(621430880082115);
UPDATE directory.expansion_publications p SET active = false
FROM directory.expansion_batches b
WHERE p.batch_id = b.id AND b.id = '${id}' AND b.release_sha256 = '${releaseSha256}';
SELECT count(*) FROM directory.expansion_publications p
JOIN directory.expansion_batches b ON b.id = p.batch_id
WHERE b.id = '${id}' AND b.release_sha256 = '${releaseSha256}' AND NOT p.active;
COMMIT;`).trim();
if (count !== "1") throw new Error("Expected an exact previously published expansion");
console.log(JSON.stringify({ id, withdrawn: true }));
