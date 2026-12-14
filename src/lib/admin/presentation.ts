import type { OrderStatus } from "@/lib/contracts";

export const statusLabels: Record<OrderStatus, string> = {
  pending: "Pendiente de pago", paid: "Pagado", declined: "Rechazado", error: "Error de pago",
  voided: "Pago anulado", shipped: "Enviado", delivered: "Entregado", expired: "Pago no completado", cancelled: "Cancelado",
};
export const formatMoney = (value: number) => new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "COP", maximumFractionDigits: 0,
}).format(value);
export const formatDate = (value: Date) => new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota",
}).format(value);

export type AdminResult = { ok: boolean; message: string; destination?: string };

const paymentMethods: Record<string, string> = {
  NEQUI: "Nequi", CARD: "Tarjeta", PSE: "PSE", DAVIPLATA: "Daviplata", BANCOLOMBIA_TRANSFER: "Botón Bancolombia",
  BANCOLOMBIA_QR: "QR Bancolombia", BANCOLOMBIA_BNPL: "Compra ya, paga después (Bancolombia)", PCOL: "Puntos Colombia", SU_PLUS: "SU+ Pay",
};
export const paymentMethodLabel = (value: string | null | undefined) => (value ? paymentMethods[value] ?? value : "Sin confirmar");
