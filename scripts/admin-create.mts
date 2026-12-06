import { randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { user, account } from "../src/lib/db/auth-schema.ts";
import { withWriteLock } from "../src/lib/db/write-lock.ts";

const { values } = parseArgs({ options: {
  email: { type: "string" }, password: { type: "string" }, name: { type: "string" },
} });
const input = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128),
  name: z.string().trim().min(1).max(100),
}).safeParse({
  email: values.email ?? process.env.ADMIN_EMAIL,
  password: values.password ?? process.env.ADMIN_PASSWORD,
  name: values.name ?? process.env.ADMIN_NAME ?? "Administración",
});

if (!input.success) {
  console.error("Indica --email y --password (12 a 128 caracteres), o ADMIN_EMAIL y ADMIN_PASSWORD.");
  process.exitCode = 1;
} else {
  const client = createClient({ url: `file:${process.env.DATABASE_PATH ?? "data/vitalbacter.db"}`, timeout: 5000 });
  const database = drizzle(client);
  try {
    const passwordHash = await hashPassword(input.data.password);
    await withWriteLock(() => database.transaction(async (tx) => {
      const existing = await tx.select({ id: user.id }).from(user).where(eq(user.email, input.data.email)).limit(1);
      if (existing.length) throw new Error("duplicate");
      const id = randomUUID();
      await tx.insert(user).values({
        id, email: input.data.email, name: input.data.name, emailVerified: true, updatedAt: new Date(),
      });
      await tx.insert(account).values({
        id: randomUUID(), accountId: id, providerId: "credential", userId: id,
        password: passwordHash, updatedAt: new Date(),
      });
    }));
    console.log("Administrador creado. El registro público sigue deshabilitado.");
  } catch {
    console.error("No se pudo crear el administrador. Revisa las migraciones y que el correo no exista.");
    process.exitCode = 1;
  } finally {
    client.close();
  }
}
