import type { PaymentResult } from "../db/payments";
import { notifyOrderAlert, notifyPaidOrder } from "./index";

type Effects = {
  paid: typeof notifyPaidOrder;
  alert: typeof notifyOrderAlert;
  revalidate: () => void | Promise<void>;
};

/** Un fallo de caché o de un aviso nunca impide ejecutar los demás. */
export async function runPaymentEffects(result: PaymentResult, effects: Effects): Promise<void> {
  try {
    if (result.paidOrder) await effects.paid(result.paidOrder);
  } catch { console.error("pagos: no se pudo enviar la confirmación"); }
  try {
    if (result.ownerNotice) {
      const notice = result.ownerNotice;
      await effects.alert(notice.order, notice.message, notice.transactionId);
    }
  } catch { console.error("pagos: no se pudo enviar la alerta al dueño"); }
  try {
    if (result.changed) await effects.revalidate();
  } catch { console.error("pagos: no se pudo invalidar el catálogo"); }
}

async function notifyPaidWithItems(order: Parameters<typeof notifyPaidOrder>[0]) {
  const { orderItemsFor } = await import("../data/order-history");
  await notifyPaidOrder(order, await orderItemsFor(order.id).catch(() => []));
}

export const paymentNotifications = { paid: notifyPaidWithItems as typeof notifyPaidOrder, alert: notifyOrderAlert };
