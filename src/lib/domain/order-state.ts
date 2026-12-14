import { DomainError } from "./errors";

export type OrderState = "pending" | "paid" | "declined" | "error" | "voided" | "shipped" | "delivered" | "expired" | "cancelled";
export type PaymentState = "PENDING" | "APPROVED" | "DECLINED" | "ERROR" | "VOIDED";

const transitions: Record<OrderState, readonly OrderState[]> = {
  pending: ["paid", "declined", "error", "voided", "expired", "cancelled"],
  paid: ["shipped", "cancelled", "voided"],
  shipped: ["delivered"],
  delivered: [],
  declined: ["paid"],
  error: ["paid"],
  voided: ["paid"],
  expired: ["paid"],
  cancelled: ["paid"],
};

export function canTransition(from: OrderState, to: OrderState): boolean {
  return transitions[from].includes(to);
}

export function assertAdminTransition(from: OrderState, to: OrderState): void {
  if (!["shipped", "delivered", "cancelled"].includes(to) || !canTransition(from, to)) {
    throw new DomainError("Ese cambio de estado no está permitido.");
  }
}

export function paymentTransition(from: OrderState, status: PaymentState): OrderState {
  const states: Record<PaymentState, OrderState> = {
    PENDING: "pending", APPROVED: "paid", DECLINED: "declined", ERROR: "error", VOIDED: "voided",
  };
  const target = states[status];
  return canTransition(from, target) ? target : from;
}

export const PAYMENT_ALERTS = {
  cancelled: "Pago recibido después de cancelar el pedido",
  expired: "Pago recibido después del cierre por falta de pago",
  stock: "Stock insuficiente: revisar existencias o devolver el pago",
  duplicate: "Pago duplicado: revisar devolución en Wompi",
  voided: "Pago anulado: revisar el pedido en Wompi",
  shippedVoid: "Pago anulado después del envío: revisar el pedido en Wompi",
} as const;

export function mergeAlerts(...values: (string | null | undefined)[]): string | null {
  const messages = values.flatMap((value) => value?.split("\n").filter(Boolean) ?? []);
  return [...new Set(messages)].join("\n") || null;
}

export function paymentDecision(order: { status: OrderState; wompiTransactionId: string | null }, payment: { id: string; status: PaymentState }) {
  const alreadyPaid = ["paid", "shipped", "delivered"].includes(order.status);
  if (payment.status === "APPROVED" && alreadyPaid) {
    return { status: order.status, approve: false, restore: false,
      alert: order.wompiTransactionId === payment.id ? null : PAYMENT_ALERTS.duplicate };
  }
  if (payment.status === "VOIDED" && alreadyPaid) {
    if (order.wompiTransactionId !== payment.id) {
      return { status: order.status, approve: false, restore: false, alert: null };
    }
    return { status: order.status === "paid" ? "voided" as const : order.status,
      approve: false, restore: order.status === "paid",
      alert: order.status === "paid" ? PAYMENT_ALERTS.voided : PAYMENT_ALERTS.shippedVoid };
  }
  const status = paymentTransition(order.status, payment.status);
  const lateApproval = payment.status === "APPROVED" && (order.status === "cancelled" || order.status === "expired");
  return { status, approve: status === "paid" && order.status !== "paid", restore: false,
    alert: lateApproval ? (order.status === "cancelled" ? PAYMENT_ALERTS.cancelled : PAYMENT_ALERTS.expired) : null };
}
