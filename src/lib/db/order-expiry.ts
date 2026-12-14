import { and, eq, lt } from "drizzle-orm";
import { db } from "./index";
import { orders } from "./schema";
import { recordOrderEvent, SYSTEM_ACTOR } from "./order-events";
import { writeTransaction } from "./transaction";

/** Un pedido sin pagar se cierra a los 10 minutos. */
export const PENDING_PAYMENT_MS = 10 * 60 * 1000;

/**
 * Marca como «Pago no completado» los pedidos pendientes que superaron la ventana de pago.
 * Si el cliente paga después, el pago se aplica igual y el pedido queda con una alerta.
 */
export async function expireUnpaidOrders(now = Date.now(), database: typeof db = db): Promise<number> {
  return writeTransaction(async (tx) => {
    const cutoff = new Date(now - PENDING_PAYMENT_MS);
    const stale = await tx.select({ id: orders.id }).from(orders)
      .where(and(eq(orders.status, "pending"), lt(orders.createdAt, cutoff)))
      .limit(200);
    if (!stale.length) return 0;
    let closed = 0;
    for (const { id } of stale) {
      // Condición de estado para no pisar un pago que llegue en el mismo instante.
      const updated = await tx.update(orders).set({ status: "expired" })
        .where(and(eq(orders.id, id), eq(orders.status, "pending")))
        .returning({ id: orders.id });
      if (!updated.length) continue;
      await recordOrderEvent(tx, {
        orderId: id, type: "status", status: "expired", actor: SYSTEM_ACTOR,
        detail: "Estado: Pendiente de pago → Pago no completado. El cliente no pagó en los 10 minutos siguientes.",
      });
      closed++;
    }
    return closed;
  }, database);
}
