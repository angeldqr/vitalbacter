import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Las pruebas nunca tocan la base de datos real.
  test: { environment: "node", include: ["src/**/*.test.ts"], env: { DATABASE_PATH: ":memory:" } },
});
