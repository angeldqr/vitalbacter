import { MAX_POR_PRODUCTO } from "@/data/limites";
import type { CartLine, Product } from "@/lib/contracts";

/** Datos mínimos del catálogo que necesitan el carrito y el checkout. */
export type CatalogItem = Pick<Product, "id" | "slug" | "name" | "priceCop" | "stock" | "imagePath">;

export type CartRow = { product: CatalogItem; quantity: number };

/** Cruza el carrito guardado con el catálogo actual: precios y existencias vienen siempre del catálogo. */
export function reconcile(lines: CartLine[], products: CatalogItem[]) {
  const rows: CartRow[] = [];
  const unavailable: { productId: number; name: string | null }[] = [];
  const adjusted: { name: string; from: number; to: number }[] = [];
  for (const l of lines) {
    const product = products.find((p) => p.id === l.productId);
    if (!product || product.stock <= 0) {
      unavailable.push({ productId: l.productId, name: product?.name ?? null });
      continue;
    }
    const quantity = Math.min(l.quantity, product.stock, MAX_POR_PRODUCTO);
    if (quantity < l.quantity) adjusted.push({ name: product.name, from: l.quantity, to: quantity });
    rows.push({ product, quantity });
  }
  const total = rows.reduce((sum, r) => sum + r.product.priceCop * r.quantity, 0);
  return { rows, unavailable, adjusted, total };
}
