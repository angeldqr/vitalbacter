import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { expect, it } from "vitest";
import * as schema from "./schema";
import * as authSchema from "./auth-schema";
import { seedInitialData } from "./seed";

it.each(["production", "development"])("carga reseñas una vez y respeta los productos de %s", async (environment) => {
  const client = createClient({ url: ":memory:", timeout: 5000 });
  const database = drizzle(client, { schema: { ...schema, ...authSchema } });
  try {
    await migrate(database, { migrationsFolder: "drizzle" });
    await seedInitialData(database, environment);
    expect(await database.select().from(schema.products)).toHaveLength(environment === "production" ? 0 : 2);
    const reviews = await database.select().from(schema.reviews);
    expect(reviews.map((review) => [review.authorLabel, review.imagePath, review.published])).toEqual([
      ["Clientes en la página", "/images/resenas/resena-03.webp", true],
      ["Cliente", "/images/resenas/resena-06.webp", true],
    ]);
    await database.update(schema.reviews).set({ published: false });
    expect(await seedInitialData(database, environment)).toEqual({ productsCreated: 0, reviewsCreated: 0 });
    expect((await database.select().from(schema.reviews)).every((review) => !review.published)).toBe(true);
  } finally { client.close(); }
});
