import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";

it("detiene el arranque sin secreto de producción y acepta un secreto efímero", () => {
  const run = (secret: string) => spawnSync(process.execPath, ["scripts/validate-env.mts"], {
    env: { ...process.env, NODE_ENV: "production", BETTER_AUTH_SECRET: secret }, encoding: "utf8",
  });
  expect(run("").status).toBe(1);
  expect(run("corto").stderr).toContain("BETTER_AUTH_SECRET");
  expect(run("a".repeat(32)).status).toBe(0);
});

it("el respaldo conserva siete carpetas completas y respeta directorios ajenos", async () => {
  const temporary = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Temp", "opencode") : tmpdir();
  const directory = await mkdtemp(join(temporary, "vitalbacter-backup-"));
  const source = join(directory, "source.db");
  const root = join(directory, "backups");
  const database = new DatabaseSync(source);
  database.exec("CREATE TABLE example (value TEXT); INSERT INTO example VALUES ('ejemplo')");
  database.close();
  await mkdir(join(root, "carpeta-ajena"), { recursive: true });
  try {
    for (let i = 0; i < 9; i++) {
      const result = spawnSync(process.execPath, ["scripts/backup.mts"], {
        env: { ...process.env, DATABASE_PATH: source, UPLOADS_DIR: join(directory, "uploads"), BACKUPS_DIR: root },
        encoding: "utf8",
      });
      expect(result.status, result.stderr).toBe(0);
    }
    const folders = (await readdir(root)).filter((name) => name !== "carpeta-ajena");
    expect(folders).toHaveLength(7);
    for (const folder of folders) {
      const copy = new DatabaseSync(join(root, folder, "vitalbacter.db"), { readOnly: true });
      try { expect(copy.prepare("SELECT value FROM example").get()?.value).toBe("ejemplo"); } finally { copy.close(); }
    }
  } finally { await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }); }
}, 15000);

it("las dos instalaciones Docker reciben la configuración de pnpm", async () => {
  const dockerfile = await readFile(resolve("Dockerfile"), "utf8");
  expect(dockerfile.match(/COPY package\.json pnpm-lock\.yaml pnpm-workspace\.yaml \.\//g)).toHaveLength(2);
  const entrypoint = await readFile(resolve("docker/entrypoint.sh"), "utf8");
  expect(entrypoint.indexOf("node scripts/validate-env.mts")).toBeLessThan(entrypoint.indexOf("node scripts/migrate.mts"));
});
