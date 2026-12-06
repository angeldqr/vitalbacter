import { connection } from "next/server";
import { SiteHeader } from "@/components/site-header";
import { getActiveProducts } from "@/lib/data/catalog";

/** Header con existencias del catálogo para que el contador del carrito no cuente productos no disponibles. */
export async function SiteHeaderConStock() {
  await connection();
  const products = await getActiveProducts();
  return <SiteHeader stock={Object.fromEntries(products.map((p) => [p.id, p.stock]))} />;
}
