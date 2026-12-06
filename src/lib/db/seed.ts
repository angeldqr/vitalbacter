import { sql } from "drizzle-orm";
import { products, reviews } from "./schema.ts";
import type { db } from "./index.ts";
import { withWriteLock } from "./write-lock.ts";

export async function seedInitialData(database: Pick<typeof db, "transaction">, environment: string | undefined) {
  return withWriteLock(() => database.transaction(async (tx) => {
    await tx.run(sql`PRAGMA busy_timeout=5000`);
    const [existingProduct] = await tx.select({ id: products.id }).from(products).limit(1);
    let productsCreated = 0;
    if (environment !== "production" && !existingProduct) {
      await tx.insert(products).values([
        {
          slug: "spray-60-ml", name: "Vital Bacter H2O spray 60 ml",
          shortDescription: "Producto de ejemplo. Precio y descripción por confirmar.",
          description: "Producto de ejemplo para desarrollo.", priceCop: 35000, stock: 20,
          imagePath: "/images/frasco.webp", sort: 1,
        },
        {
          slug: "gotero-30-ml", name: "Vital Bacter H2O gotero 30 ml",
          shortDescription: "Producto de ejemplo. Precio y descripción por confirmar.",
          description: "Producto de ejemplo para desarrollo.", priceCop: 25000, stock: 0,
          imagePath: "/images/frasco.webp", sort: 2,
        },
      ]);
      productsCreated = 2;
    }
    const [existingReview] = await tx.select({ id: reviews.id }).from(reviews).limit(1);
    if (!existingReview) await tx.insert(reviews).values([
      {
        authorLabel: "Clientes en la página", text: "Comentarios de clientes sobre la puntualidad del envío.",
        imagePath: "/images/resenas/resena-03.webp", published: true, sort: 1,
      },
      { authorLabel: "Cliente", text: "Pedido recibido.", imagePath: "/images/resenas/resena-06.webp", published: true, sort: 2 },
    ]);
    return { productsCreated, reviewsCreated: existingReview ? 0 : 2 };
  }));
}
