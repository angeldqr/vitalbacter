import { backup, DatabaseSync } from "node:sqlite";
import { chmod, cp, mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { backupNamesToRemove } from "../src/lib/domain/backups.ts";

const source = resolve(process.env.DATABASE_PATH ?? "data/vitalbacter.db");
const root = resolve(process.env.BACKUPS_DIR ?? join(source, "..", "backups"));
const name = `${new Date().toISOString().replaceAll(/[:.]/g, "-")}-${randomUUID().slice(0, 8)}`;
const destination = join(root, name);
const partial = join(root, `.partial-${name}`);
const database = new DatabaseSync(source, { readOnly: true });
try {
  await mkdir(partial, { recursive: true, mode: 0o700 });
  const target = join(partial, "vitalbacter.db");
  await backup(database, target);
  await chmod(target, 0o600);
  const uploads = resolve(process.env.UPLOADS_DIR ?? join(source, "..", "uploads"));
  try {
    await cp(uploads, join(partial, "uploads"), { recursive: true, errorOnExist: true, force: false });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  await rename(partial, destination);
  const entries = await readdir(root, { withFileTypes: true });
  const complete: string[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    try {
      if ((await stat(join(root, entry.name, "vitalbacter.db"))).isFile()) complete.push(entry.name);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  for (const obsolete of backupNamesToRemove(complete)) await rm(join(root, obsolete), { recursive: true });
  console.log(`Respaldo completo: ${basename(destination)}`);
} finally {
  database.close();
}
