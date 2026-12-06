import { backup, DatabaseSync } from "node:sqlite";
import { chmod, cp, mkdir } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { randomUUID } from "node:crypto";

const source = resolve(process.env.DATABASE_PATH ?? "data/vitalbacter.db");
const root = resolve(process.env.BACKUPS_DIR ?? join(source, "..", "backups"));
const name = `${new Date().toISOString().replaceAll(/[:.]/g, "-")}-${randomUUID().slice(0, 8)}`;
const destination = join(root, name);
const database = new DatabaseSync(source, { readOnly: true });
try {
  await mkdir(destination, { recursive: true, mode: 0o700 });
  const target = join(destination, "vitalbacter.db");
  await backup(database, target);
  await chmod(target, 0o600);
  const uploads = resolve(process.env.UPLOADS_DIR ?? join(source, "..", "uploads"));
  try {
    await cp(uploads, join(destination, "uploads"), { recursive: true, errorOnExist: true, force: false });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  console.log(`Respaldo completo: ${basename(destination)}`);
} finally {
  database.close();
}
