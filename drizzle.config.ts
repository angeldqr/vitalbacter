import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: ["./src/lib/db/schema.ts", "./src/lib/db/auth-schema.ts"],
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: { url: `file:${process.env.DATABASE_PATH ?? "data/vitalbacter.db"}` },
});
