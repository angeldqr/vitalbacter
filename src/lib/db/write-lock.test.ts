import { mkdtemp, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";
import { withLockedAdapter, withWriteLock } from "./write-lock";

it("serializa transacciones y escrituras sueltas concurrentes en un archivo SQLite", async () => {
  const root = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Temp", "opencode") : tmpdir();
  const directory = await mkdtemp(join(root, "vitalbacter-lock-"));
  try {
    // El proceso separado libera todos los handles nativos antes de limpiar en Windows.
    const code = `
      import { createClient } from "@libsql/client";
      import { withWriteLock } from ${JSON.stringify(pathToFileURL(resolve("src/lib/db/write-lock.ts")).href)};
      const client = createClient({ url: "file:" + process.env.TEST_DB_PATH, timeout: 5000 });
      try {
        await client.execute("CREATE TABLE counter (value INTEGER NOT NULL)");
        await client.execute("INSERT INTO counter VALUES (0)");
        await Promise.all(Array.from({ length: 40 }, (_, index) => withWriteLock(async () => {
          if (index % 2) await client.execute("UPDATE counter SET value=value+1");
          else {
            const tx = await client.transaction("write");
            try {
              await tx.execute("UPDATE counter SET value=value+1");
              await new Promise(resolve => setImmediate(resolve));
              await tx.commit();
            } finally { tx.close(); }
          }
        })));
        console.log(JSON.stringify({
          value: (await client.execute("SELECT value FROM counter")).rows[0].value,
          timeout: (await client.execute("PRAGMA busy_timeout")).rows[0].timeout
        }));
      } finally { client.close(); }
    `;
    const result = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
      env: { ...process.env, TEST_DB_PATH: join(directory, "test.db") }, encoding: "utf8", timeout: 15000,
    });
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ value: 40, timeout: 5000 });
  } finally { await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }); }
}, 20000);

it("libera el bloqueo al fallar, permite composición y cubre el adaptador de sesiones", async () => {
  const calls: string[] = [];
  const adapter = withLockedAdapter({
    async create() { calls.push("session"); },
    async transaction(work: () => Promise<void>) { await work(); },
  });
  await expect(withWriteLock(async () => { throw new Error("prueba"); })).rejects.toThrow();
  await Promise.all([
    withWriteLock(async () => {
      calls.push("start");
      await withWriteLock(async () => { calls.push("nested"); });
      await new Promise<void>((resolve) => setImmediate(resolve));
      calls.push("end");
    }),
    adapter.create(),
  ]);
  expect(calls).toEqual(["start", "nested", "end", "session"]);
  await adapter.transaction(() => adapter.create());
  expect(calls.at(-1)).toBe("session");
});
