import { sql } from "drizzle-orm";
import { products, reviews } from "./schema.ts";
import type { db } from "./index.ts";
import { withWriteLock } from "./write-lock.ts";

// Comentarios reales de la página de Facebook: solo nombre e inicial; las capturas tienen nombres y fotos ocultos.
const img = (n: string) => `/images/resenas/resena-${n}.webp`;
const RESENAS_INICIALES = [
  { authorLabel: "Orlando O.", text: "Lo felicito por este buen producto. Gracias a él he podido controlar el acné. Noté un buen resultado en pocos días de uso. Se lo recomiendo a todos: es un excelente producto.", imagePath: img("01") },
  { authorLabel: "Kelly C.", text: "Quería felicitarlo por la calidad y efectividad de su producto. Gracias a Vital Bacter he podido controlar el acné y las manchas en pocos días de uso.", imagePath: img("02") },
  { authorLabel: "Esteban P.", text: "Muy eficiente el producto. Lo he venido usando aproximadamente semana y media y he visto resultados muy satisfactorios.", imagePath: img("07") },
  { authorLabel: "Milena C.", text: "Le agradezco su seriedad y puntualidad en la entrega. Este tratamiento me ha ayudado a controlar mi problema de acné. Seguiré con ustedes.", imagePath: img("05") },
  { authorLabel: "Jaime M.", text: "Buen producto. Me ha mejorado mucho el acné, si se sigue juiciosamente el tratamiento.", imagePath: img("04") },
  { authorLabel: "Yorsiris M.", text: "Pedido recibido en menos de lo que imaginé. Gracias por la seriedad y el cumplimiento.", imagePath: img("03") },
  { authorLabel: "Ximena F.", text: "Muchas gracias por el envío, muy puntual.", imagePath: img("03") },
  { authorLabel: "Darío P.", text: "Pedido recibido. Gracias por su puntualidad y cumplimiento.", imagePath: img("06") },
].map((r, i) => ({ ...r, published: true, sort: i + 1 }));

const ANTERIORES = new Set(["Clientes en la página|/images/resenas/resena-03.webp", "Cliente|/images/resenas/resena-06.webp"]);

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
    // Si solo están las dos reseñas de la carga anterior, se reemplazan; lo que haya creado el dueño no se toca.
    const existing = await tx.select({ authorLabel: reviews.authorLabel, imagePath: reviews.imagePath }).from(reviews);
    const soloAnteriores = existing.length > 0 && existing.every((r) => ANTERIORES.has(`${r.authorLabel}|${r.imagePath}`));
    if (soloAnteriores) await tx.delete(reviews);
    const crear = existing.length === 0 || soloAnteriores;
    if (crear) await tx.insert(reviews).values(RESENAS_INICIALES);
    return { productsCreated, reviewsCreated: crear ? RESENAS_INICIALES.length : 0 };
  }));
}
