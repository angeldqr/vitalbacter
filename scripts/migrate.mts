import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { withWriteLock } from "../src/lib/db/write-lock.ts";

const path = process.env.DATABASE_PATH ?? "data/vitalbacter.db";
mkdirSync(dirname(path), { recursive: true });

const client = createClient({ url: `file:${path}`, timeout: 5000 });
try {
  await withWriteLock(async () => {
    await client.executeMultiple("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;");
    await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  });
  console.log("Migraciones aplicadas");
} finally {
  client.close();
}
