import { spawnSync } from "node:child_process";

export function runSql(sql) {
  if (process.env.PGDATABASE !== "supplier_directory" || !process.env.PGHOST || !process.env.PGUSER) {
    throw new Error("Set PGHOST, PGUSER and PGDATABASE=supplier_directory");
  }
  const result = spawnSync("psql", ["-X", "-w", "-qAt", "-v", "ON_ERROR_STOP=1"], {
    input: sql, encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || "PostgreSQL command failed");
  return result.stdout;
}
