import { and, count, eq, gte, inArray, isNull, lt } from "drizzle-orm";
import type { CheckoutInput } from "../contracts";
import { calculateOrder } from "../domain/cart";
import { DomainError } from "../domain/errors";
import { createReference } from "../domain/reference";
import { buildCheckoutUrl, checkoutConfiguration } from "../wompi/client";
import { orderEvents, orderItems, orders, products } from "./schema";
import { writeTransaction, type WriteTransaction } from "./transaction";
import { recordOrderEvent, SYSTEM_ACTOR } from "./order-events";

/** Tope global de pedidos sin pagar en la última ventana: frena la creación masiva desde muchas IP. */
export const PENDING_WINDOW_MS = 10 * 60 * 1000;
export const MAX_RECENT_PENDING = 200;
/** Los pedidos que nunca se pagaron se borran a los 30 días (política de datos personales). */
export const UNPAID_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const PURGE_EVERY_MS = 60 * 60 * 1000;
let lastPurge = 0;

export async function purgeUnpaidOrders(tx: WriteTransaction, now = Date.now()): Promise<number> {
  const cutoff = new Date(now - UNPAID_RETENTION_MS);
  const stale = await tx.select({ id: orders.id }).from(orders).where(and(
    lt(orders.createdAt, cutoff), isNull(orders.paidAt),
    inArray(orders.status, ["pending", "declined", "error", "voided", "expired", "cancelled"]),
  )).limit(500);
  if (!stale.length) return 0;
  const ids = stale.map((order) => order.id);
  // La conexión no activa las claves foráneas de SQLite: los hijos se borran de forma explícita.
  await tx.delete(orderEvents).where(inArray(orderEvents.orderId, ids));
  await tx.delete(orderItems).where(inArray(orderItems.orderId, ids));
  await tx.delete(orders).where(inArray(orders.id, ids));
  return ids.length;
}

export async function insertPendingOrder(input: CheckoutInput) {
  checkoutConfiguration();
  return writeTransaction(async (tx) => {
    const now = Date.now();
    if (now - lastPurge > PURGE_EVERY_MS) {
      lastPurge = now;
      await purgeUnpaidOrders(tx, now);
    }
    const [recent] = await tx.select({ total: count() }).from(orders)
      .where(and(eq(orders.status, "pending"), gte(orders.createdAt, new Date(now - PENDING_WINDOW_MS))));
    if ((recent?.total ?? 0) >= MAX_RECENT_PENDING) {
      throw new DomainError("Estamos recibiendo muchos pedidos en este momento. Intenta de nuevo en unos minutos.");
    }
    const catalog = await tx.select().from(products).where(inArray(products.id, input.lines.map((line) => line.productId)));
    const { items, totalCop } = calculateOrder(input.lines, catalog);
    const reference = createReference();
    const checkoutUrl = buildCheckoutUrl(reference, totalCop, input);
    const [order] = await tx.insert(orders).values({
      reference, status: "pending", firstName: input.firstName, lastName: input.lastName,
      idNumber: input.idNumber, email: input.email, phone: input.phone,
      department: input.department, city: input.city, address: input.address, notes: input.notes,
      subtotalCop: totalCop, totalCop, dataConsentAt: new Date(),
    }).returning({ id: orders.id });
    await tx.insert(orderItems).values(items.map((item) => ({ ...item, orderId: order.id })));
    await recordOrderEvent(tx, {
      orderId: order.id, type: "created", detail: "Pedido creado en la tienda; el cliente pasó a pagar en Wompi.",
      status: "pending", amountCop: totalCop, actor: SYSTEM_ACTOR,
    });
    return { reference, checkoutUrl };
  });
}
