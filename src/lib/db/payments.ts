import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "./index";
import { orderItems, orders, processedEvents, products } from "./schema";
import { toCents } from "../domain/cart";
import { DomainError } from "../domain/errors";
import { paymentTransition } from "../domain/order-state";
import type { WompiTransaction } from "../wompi/client";

export class PaymentConflict extends DomainError {}

export async function applyPayment(transaction: WompiTransaction, database: typeof db = db) {
  const eventId = `wompi:${transaction.id}:${transaction.status}`;
  return database.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.reference, transaction.reference)).limit(1);
    if (!order) throw new PaymentConflict("Pedido no encontrado.");
    if (transaction.currency !== "COP" || toCents(order.totalCop) !== transaction.amount_in_cents) {
      throw new PaymentConflict("El importe del pago no coincide.");
    }
    if (order.wompiTransactionId && order.wompiTransactionId !== transaction.id) {
      throw new PaymentConflict("El pedido tiene otro pago asociado.");
    }
    const inserted = await tx.insert(processedEvents).values({ id: eventId }).onConflictDoNothing().returning();
    if (!inserted.length) return { changed: false, paidOrder: null };
    const next = paymentTransition(order.status, transaction.status);
    if (next === order.status) return { changed: false, paidOrder: null };
    if (next === "paid") {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      if (!items.length) throw new PaymentConflict("El pedido no contiene artículos.");
      for (const item of items) {
        if (!item.productId) throw new PaymentConflict("Producto eliminado; revisa el pago.");
        const updated = await tx.update(products).set({ stock: sql`${products.stock} - ${item.quantity}` })
          .where(and(eq(products.id, item.productId), gte(products.stock, item.quantity))).returning({ id: products.id });
        if (!updated.length) throw new PaymentConflict("Stock insuficiente; revisa el pago.");
      }
    }
    const [updatedOrder] = await tx.update(orders).set({
      status: next, wompiTransactionId: transaction.id, paymentMethod: transaction.payment_method_type ?? null,
      ...(next === "paid" ? { paidAt: new Date() } : {}),
    }).where(and(eq(orders.id, order.id), eq(orders.status, order.status))).returning();
    if (!updatedOrder) throw new PaymentConflict("El pedido cambió durante el pago.");
    return { changed: true, paidOrder: next === "paid" ? updatedOrder : null };
  });
}
