import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../db";
import { orderEvents, orderItems, orders } from "../db/schema";

export async function orderItemsFor(orderId: number) {
  return db.select({ name: orderItems.name, quantity: orderItems.quantity, unitPriceCop: orderItems.unitPriceCop })
    .from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function orderEventsFor(orderId: number) {
  return db.select().from(orderEvents).where(eq(orderEvents.orderId, orderId)).orderBy(desc(orderEvents.createdAt), desc(orderEvents.id));
}

/** Pedidos pagados que todavía no tienen guía: se muestran primero los más recientes. */
export async function ordersToDispatch() {
  return db.select().from(orders).where(and(eq(orders.status, "paid"), isNull(orders.trackingNumber)))
    .orderBy(desc(orders.paidAt), desc(orders.id)).limit(50);
}
