import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Importes en pesos colombianos enteros (COP). Wompi recibe centavos: valor * 100.

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`);
const updatedAt = () =>
  integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`)
    .$onUpdate(() => new Date());

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortDescription: text("short_description").notNull().default(""),
  description: text("description").notNull().default(""),
  priceCop: integer("price_cop").notNull(),
  stock: integer("stock").notNull().default(0),
  imagePath: text("image_path"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  sort: integer("sort").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const ORDER_STATUSES = [
  "pending",
  "paid",
  "declined",
  "error",
  "voided",
  "shipped",
  "delivered",
  // El cliente no completó el pago dentro de los 10 minutos.
  "expired",
  "cancelled",
] as const;

export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    reference: text("reference").notNull().unique(),
    status: text("status", { enum: ORDER_STATUSES }).notNull().default("pending"),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    idNumber: text("id_number").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    department: text("department").notNull(),
    city: text("city").notNull(),
    address: text("address").notNull(),
    notes: text("notes"),
    subtotalCop: integer("subtotal_cop").notNull(),
    // El envío lo paga el cliente contra entrega, así que hoy total = subtotal.
    totalCop: integer("total_cop").notNull(),
    wompiTransactionId: text("wompi_transaction_id"),
    paymentMethod: text("payment_method"),
    trackingNumber: text("tracking_number"),
    // Motivo por el que el pedido necesita revisión manual del dueño (pago tardío, stock insuficiente, anulación).
    alert: text("alert"),
    dataConsentAt: integer("data_consent_at", { mode: "timestamp_ms" }).notNull(),
    paidAt: integer("paid_at", { mode: "timestamp_ms" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_created_idx").on(t.createdAt)],
);

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  unitPriceCop: integer("unit_price_cop").notNull(),
  quantity: integer("quantity").notNull(),
});

export const ORDER_EVENT_TYPES = ["created", "payment", "status", "alert", "alert_reviewed", "note", "contact"] as const;

// Historial inmutable de cada pedido: pagos, cambios de estado, notas y contactos del dueño.
export const orderEvents = sqliteTable(
  "order_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    type: text("type", { enum: ORDER_EVENT_TYPES }).notNull(),
    detail: text("detail").notNull(),
    status: text("status"),
    amountCop: integer("amount_cop"),
    paymentMethod: text("payment_method"),
    transactionId: text("transaction_id"),
    actor: text("actor").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("order_events_order_idx").on(t.orderId, t.createdAt)],
);

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  authorLabel: text("author_label").notNull(),
  text: text("text").notNull().default(""),
  imagePath: text("image_path"),
  city: text("city"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  sort: integer("sort").notNull().default(0),
  createdAt: createdAt(),
});

export const shipmentProofs = sqliteTable("shipment_proofs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  imagePath: text("image_path").notNull(),
  city: text("city"),
  caption: text("caption"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  sort: integer("sort").notNull().default(0),
  createdAt: createdAt(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

// Idempotencia del webhook de Wompi.
export const processedEvents = sqliteTable("processed_events", {
  id: text("id").primaryKey(),
  receivedAt: createdAt(),
});
