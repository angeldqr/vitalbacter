import { DomainError } from "./errors";

export type OrderState = "pending" | "paid" | "declined" | "error" | "voided" | "shipped" | "delivered" | "cancelled";
export type PaymentState = "PENDING" | "APPROVED" | "DECLINED" | "ERROR" | "VOIDED";

const transitions: Record<OrderState, readonly OrderState[]> = {
  pending: ["paid", "declined", "error", "voided", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  declined: [],
  error: [],
  voided: [],
  cancelled: [],
};

export function canTransition(from: OrderState, to: OrderState): boolean {
  return transitions[from].includes(to);
}

export function assertAdminTransition(from: OrderState, to: OrderState, trackingNumber?: string): void {
  if (!["shipped", "delivered", "cancelled"].includes(to) || !canTransition(from, to)) {
    throw new DomainError("Ese cambio de estado no está permitido.");
  }
  if (to === "shipped" && !trackingNumber?.trim()) throw new DomainError("Escribe el número de guía.");
}

export function paymentTransition(from: OrderState, status: PaymentState): OrderState {
  const states: Record<PaymentState, OrderState> = {
    PENDING: "pending", APPROVED: "paid", DECLINED: "declined", ERROR: "error", VOIDED: "voided",
  };
  const target = states[status];
  return canTransition(from, target) ? target : from;
}
