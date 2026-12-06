// Contrato compartido entre la web pública y el backend. Cambios: solo por el responsable del esquema.
import type { InferSelectModel } from "drizzle-orm";
import type { ORDER_STATUSES, orders, products, reviews, shipmentProofs } from "./db/schema";

export type Product = InferSelectModel<typeof products>;
export type Review = InferSelectModel<typeof reviews>;
export type ShipmentProof = InferSelectModel<typeof shipmentProofs>;
export type Order = InferSelectModel<typeof orders>;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type CartLine = { productId: number; quantity: number };

export type CheckoutInput = {
  lines: CartLine[];
  firstName: string;
  lastName: string;
  idNumber: string;
  email: string;
  phone: string;
  department: string;
  city: string;
  address: string;
  notes?: string;
  dataConsent: boolean;
  /** Honeypot: debe llegar vacío. */
  website?: string;
};

export type CheckoutResult =
  | { ok: true; reference: string; checkoutUrl: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<keyof CheckoutInput, string>> };

export type PublicOrderStatus = {
  reference: string;
  status: OrderStatus;
  totalCop: number;
  items: { name: string; quantity: number; unitPriceCop: number }[];
};
