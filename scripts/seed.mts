import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as appSchema from "../src/lib/db/schema.ts";
import * as authSchema from "../src/lib/db/auth-schema.ts";
import { seedInitialData } from "../src/lib/db/seed.ts";

// Datos de ejemplo para desarrollo. Los productos reales los carga el dueño desde /admin.
const client = createClient({ url: `file:${process.env.DATABASE_PATH ?? "data/vitalbacter.db"}`, timeout: 5000 });
try {
  const result = await seedInitialData(drizzle(client, { schema: { ...appSchema, ...authSchema } }), process.env.NODE_ENV);
  console.log(`Carga inicial: ${result.productsCreated} productos de ejemplo y ${result.reviewsCreated} reseñas.`);
} finally {
  client.close();
}
