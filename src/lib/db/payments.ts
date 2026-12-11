import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { orders, processedEvents } from "./schema";
import { toCents } from "../domain/cart";
import { DomainError } from "../domain/errors";
import { mergeAlerts, paymentDecision, PAYMENT_ALERTS } from "../domain/order-state";
import type { WompiTransaction } from "../wompi/client";
import { writeTransaction } from "./transaction";
import { allocateStock, restoreStock } from "./inventory";
import type { Order } from "../contracts";
import { paymentEvent, recordOrderEvent, SYSTEM_ACTOR, WOMPI_ACTOR } from "./order-events";
import { statusLabels } from "../admin/presentation";

export type PaymentResult = {
  changed: boolean;
  paidOrder: Order | null;
  ownerNotice: { order: Order; transactionId: string; message: string } | null;
};

export class PaymentConflict extends DomainError {}

export async function applyPayment(transaction: WompiTransaction, database: typeof db = db): Promise<PaymentResult> {
  const eventId = `wompi:${transaction.id}:${transaction.status}`;
  return writeTransaction(async (tx) => {
    const unchanged: PaymentResult = { changed: false, paidOrder: null, ownerNotice: null };
    const [order] = await tx.select().from(orders).where(eq(orders.reference, transaction.reference)).limit(1);
    if (!order) throw new PaymentConflict("Pedido no encontrado.");
    if (transaction.currency !== "COP" || toCents(order.totalCop) !== transaction.amount_in_cents) {
      throw new PaymentConflict("El importe del pago no coincide.");
    }
    const inserted = await tx.insert(processedEvents).values({ id: eventId }).onConflictDoNothing().returning();
    // Recupera aprobaciones antiguas que quedaron registradas pero nunca aplicadas.
    const unappliedApproval = transaction.status === "APPROVED" && !order.paidAt
      && !["paid", "shipped", "delivered"].includes(order.status);
    if (!inserted.length && !unappliedApproval) return unchanged;
    if (inserted.length) await recordOrderEvent(tx, paymentEvent(order.id, transaction));
    const decision = paymentDecision(order, transaction);
    let alert = mergeAlerts(order.alert, decision.alert);
    let stockShortage = false;
    if (decision.approve && !await allocateStock(tx, order.id, transaction.id)) {
      alert = mergeAlerts(alert, PAYMENT_ALERTS.stock);
      stockShortage = true;
    }
    if (decision.restore) await restoreStock(tx, order.id, transaction.id);
    if (decision.status === order.status && !decision.alert && !decision.approve) return unchanged;
    for (const message of [decision.alert, stockShortage ? PAYMENT_ALERTS.stock : null]) {
      if (message) await recordOrderEvent(tx, { orderId: order.id, type: "alert", detail: message, transactionId: transaction.id, actor: SYSTEM_ACTOR });
    }
    if (decision.status !== order.status) {
      await recordOrderEvent(tx, {
        orderId: order.id, type: "status", status: decision.status, transactionId: transaction.id, actor: WOMPI_ACTOR,
        detail: `Estado: ${statusLabels[order.status]} → ${statusLabels[decision.status]}.`,
      });
    }
    const [updatedOrder] = await tx.update(orders).set({
      status: decision.status, alert,
      ...(decision.approve ? {
        wompiTransactionId: transaction.id, paymentMethod: transaction.payment_method_type ?? null, paidAt: new Date(),
      } : {}),
    }).where(and(eq(orders.id, order.id), eq(orders.status, order.status))).returning();
    if (!updatedOrder) throw new PaymentConflict("El pedido cambió durante el pago.");
    return { changed: true, paidOrder: decision.approve ? updatedOrder : null,
      ownerNotice: alert ? { order: updatedOrder, transactionId: transaction.id, message: alert } : null };
  }, database);
}
