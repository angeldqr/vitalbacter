import { existsSync } from "node:fs";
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
    expect(reviews).toHaveLength(8);
    expect(reviews[0]).toMatchObject({ authorLabel: "Orlando O.", imagePath: "/images/resenas/resena-01.webp", published: true });
    // Cada reseña tiene texto y una captura que existe en public/.
    expect(reviews.every((review) => review.published && review.text && existsSync(new URL(`../../../public${review.imagePath}`, import.meta.url)))).toBe(true);
    await database.update(schema.reviews).set({ published: false });
    expect(await seedInitialData(database, environment)).toEqual({ productsCreated: 0, reviewsCreated: 0 });
    expect((await database.select().from(schema.reviews)).every((review) => !review.published)).toBe(true);
  } finally { client.close(); }
});

it("reemplaza solo las dos reseñas de la carga anterior", async () => {
  const client = createClient({ url: ":memory:", timeout: 5000 });
  const database = drizzle(client, { schema: { ...schema, ...authSchema } });
  try {
    await migrate(database, { migrationsFolder: "drizzle" });
    await database.insert(schema.reviews).values([
      { authorLabel: "Clientes en la página", imagePath: "/images/resenas/resena-03.webp", published: true },
      { authorLabel: "Cliente", imagePath: "/images/resenas/resena-06.webp", published: true },
    ]);
    expect((await seedInitialData(database, "production")).reviewsCreated).toBe(8);
    expect(await database.select().from(schema.reviews)).toHaveLength(8);

    await database.insert(schema.reviews).values({ authorLabel: "Del dueño", text: "Hola", published: true });
    expect((await seedInitialData(database, "production")).reviewsCreated).toBe(0);
    expect(await database.select().from(schema.reviews)).toHaveLength(9);
  } finally { client.close(); }
});
