import type { PublicOrderStatus } from "@/lib/contracts";
import { after, connection } from "next/server";
import { revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orderItems, orders } from "@/lib/db/schema";
import { referencePattern } from "@/lib/domain/reference";
import { allowReconciliation } from "@/lib/rate-limit";
import { fetchWompiTransaction } from "@/lib/wompi/client";
import { applyPayment } from "@/lib/db/payments";
import { paymentNotifications, runPaymentEffects } from "@/lib/notify/payment-effects";

/** Estado público de un pedido. Si llega transactionId (retorno de Wompi), concilia contra la API de Wompi. */
export async function getOrderStatus(reference: string, transactionId?: string): Promise<PublicOrderStatus | null> {
  await connection();
  if (!referencePattern.test(reference)) return null;
  let [order] = await db.select().from(orders).where(eq(orders.reference, reference)).limit(1);
  if (!order) return null;
  if (transactionId && !["paid", "shipped", "delivered"].includes(order.status) && /^[a-zA-Z0-9_-]{1,128}$/.test(transactionId)
    && allowReconciliation(reference)) {
    try {
      const transaction = await fetchWompiTransaction(transactionId);
      if (transaction.reference === reference) {
        const result = await applyPayment(transaction);
        after(() => runPaymentEffects(result, {
          ...paymentNotifications, revalidate: () => revalidateTag("products", { expire: 0 }),
        }));
        [order] = await db.select().from(orders).where(eq(orders.reference, reference)).limit(1);
      }
    } catch {
      console.error("wompi: conciliación no disponible");
    }
  }
  const items = await db.select({
    name: orderItems.name, quantity: orderItems.quantity, unitPriceCop: orderItems.unitPriceCop,
  }).from(orderItems).where(eq(orderItems.orderId, order.id));
  return { reference: order.reference, status: order.status, totalCop: order.totalCop, items };
}
