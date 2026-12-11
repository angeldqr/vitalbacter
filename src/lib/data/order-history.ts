import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { db } from "../db";
import { orderEvents, orderItems, orders } from "../db/schema";

export async function orderItemsFor(orderId: number) {
  return db.select({ name: orderItems.name, quantity: orderItems.quantity, unitPriceCop: orderItems.unitPriceCop })
    .from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function orderEventsFor(orderId: number) {
  return db.select().from(orderEvents).where(eq(orderEvents.orderId, orderId)).orderBy(desc(orderEvents.createdAt), desc(orderEvents.id));
}

/** Pedidos pagados que todavía no tienen guía: lo primero que debe atender el dueño. */
export async function ordersToDispatch() {
  return db.select().from(orders).where(and(eq(orders.status, "paid"), isNull(orders.trackingNumber)))
    .orderBy(asc(orders.paidAt), asc(orders.id)).limit(50);
}
