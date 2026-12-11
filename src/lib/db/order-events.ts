import { orderEvents } from "./schema";
import type { WriteTransaction } from "./transaction";
import type { WompiTransaction } from "../wompi/client";

export type OrderEventInput = typeof orderEvents.$inferInsert;

export const SYSTEM_ACTOR = "Tienda";
export const WOMPI_ACTOR = "Wompi";

const paymentDetails: Record<WompiTransaction["status"], string> = {
  APPROVED: "Pago aprobado", DECLINED: "Pago rechazado", PENDING: "Pago en proceso", VOIDED: "Pago anulado", ERROR: "Error en el pago",
};

export async function recordOrderEvent(tx: WriteTransaction, event: OrderEventInput) {
  await tx.insert(orderEvents).values({ ...event, detail: event.detail.slice(0, 2000) });
}

/** Cada transacción de Wompi queda registrada, también los intentos rechazados. */
export function paymentEvent(orderId: number, transaction: WompiTransaction): OrderEventInput {
  return {
    orderId, type: "payment", detail: paymentDetails[transaction.status], status: transaction.status,
    amountCop: Math.round(transaction.amount_in_cents / 100), paymentMethod: transaction.payment_method_type ?? null,
    transactionId: transaction.id, actor: WOMPI_ACTOR,
  };
}
