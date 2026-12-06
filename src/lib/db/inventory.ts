import { eq, inArray, sql } from "drizzle-orm";
import { orderItems, processedEvents, products } from "./schema";
import type { WriteTransaction } from "./transaction";

const skippedKey = (orderId: number, paymentId: string) => `stock-skipped:${orderId}:${paymentId}`;
const restoredKey = (orderId: number, paymentId: string) => `stock-restored:${orderId}:${paymentId}`;

/** Si falta alguna unidad, no se asigna stock parcial ni se rechaza el pago. */
export async function allocateStock(tx: WriteTransaction, orderId: number, paymentId: string): Promise<boolean> {
  const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  const quantities = new Map<number, number>();
  for (const item of items) {
    if (item.productId) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  const catalog = quantities.size ? await tx.select().from(products).where(inArray(products.id, [...quantities.keys()])) : [];
  const enough = items.length > 0 && items.every((item) => item.productId && item.quantity > 0)
    && [...quantities].every(([id, quantity]) => (catalog.find((product) => product.id === id)?.stock ?? -1) >= quantity);
  if (!enough) {
    await tx.insert(processedEvents).values({ id: skippedKey(orderId, paymentId) }).onConflictDoNothing();
    return false;
  }
  for (const [id, quantity] of quantities) {
    await tx.update(products).set({ stock: sql`${products.stock} - ${quantity}` }).where(eq(products.id, id));
  }
  return true;
}

/** Solo repone unidades realmente asignadas, una vez, incluso si la alerta ya se revisó. */
export async function restoreStock(tx: WriteTransaction, orderId: number, paymentId: string): Promise<void> {
  const [skipped] = await tx.select().from(processedEvents).where(eq(processedEvents.id, skippedKey(orderId, paymentId))).limit(1);
  if (skipped) return;
  const inserted = await tx.insert(processedEvents).values({ id: restoredKey(orderId, paymentId) }).onConflictDoNothing().returning();
  if (!inserted.length) return;
  const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  for (const item of items) {
    if (item.productId) await tx.update(products).set({ stock: sql`${products.stock} + ${item.quantity}` }).where(eq(products.id, item.productId));
  }
}
