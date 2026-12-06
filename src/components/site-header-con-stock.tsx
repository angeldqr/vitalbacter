import { connection } from "next/server";
import { SiteHeader } from "@/components/site-header";
import { getActiveProducts } from "@/lib/data/catalog";

/** Header con el catálogo: el contador no cuenta productos no disponibles y el mini-carrito muestra precios actuales. */
export async function SiteHeaderConStock() {
  await connection();
  const products = await getActiveProducts();
  return <SiteHeader products={products.map(({ id, slug, name, priceCop, stock, imagePath }) => ({ id, slug, name, priceCop, stock, imagePath }))} />;
}
