import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { products } from "../src/lib/db/schema.ts";

// Datos de ejemplo para desarrollo. Los productos reales los carga el dueño desde /admin.
const client = createClient({ url: `file:${process.env.DATABASE_PATH ?? "data/vitalbacter.db"}` });
const db = drizzle(client);

const existing = await db.select({ id: products.id }).from(products).limit(1);
if (existing.length) {
  console.log("Ya hay productos; no se insertó nada");
} else {
  await db.insert(products).values([
    {
      slug: "spray-60-ml",
      name: "Vital Bacter H2O spray 60 ml",
      shortDescription: "Producto de ejemplo. Precio y descripción por confirmar.",
      description: "Producto de ejemplo para desarrollo.",
      priceCop: 35000,
      stock: 20,
      imagePath: "/images/producto-frascos.jpg",
      sort: 1,
    },
    {
      slug: "gotero-30-ml",
      name: "Vital Bacter H2O gotero 30 ml",
      shortDescription: "Producto de ejemplo. Precio y descripción por confirmar.",
      description: "Producto de ejemplo para desarrollo.",
      priceCop: 25000,
      stock: 0,
      imagePath: "/images/producto-frascos.jpg",
      sort: 2,
    },
  ]);
  console.log("Productos de ejemplo insertados");
}
client.close();
