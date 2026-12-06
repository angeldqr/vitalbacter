import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as schema from "./schema";
import * as authSchema from "./auth-schema";
import type { db } from "./index";
import { applyPayment } from "./payments";
import type { WompiTransaction } from "../wompi/client";

let client: Client;
let database: typeof db;
const transaction: WompiTransaction = {
  id: "pago-ejemplo", reference: "VB-EJEMPLO", status: "APPROVED",
  amount_in_cents: 5000000, currency: "COP", payment_method_type: "NEQUI",
};

beforeEach(async () => {
  client = createClient({ url: ":memory:" });
  database = drizzle(client, { schema: { ...schema, ...authSchema } });
  await migrate(database, { migrationsFolder: "drizzle" });
  await database.insert(schema.products).values({ id: 1, slug: "ejemplo", name: "Producto de ejemplo", priceCop: 25000, stock: 5 });
  await database.insert(schema.orders).values({
    id: 1, reference: "VB-EJEMPLO", firstName: "Cliente", lastName: "de ejemplo",
    email: "ejemplo@correo.com", phone: "3000000000", idNumber: "00000000",
    department: "Atlántico", city: "Barranquilla", address: "Dirección de ejemplo",
    subtotalCop: 50000, totalCop: 50000, dataConsentAt: new Date(),
  });
  await database.insert(schema.orderItems).values({
    orderId: 1, productId: 1, name: "Producto de ejemplo", unitPriceCop: 25000, quantity: 2,
  });
});
afterEach(() => client.close());

async function snapshot() {
  const [product] = await database.select().from(schema.products);
  const [order] = await database.select().from(schema.orders);
  const events = await database.select().from(schema.processedEvents);
  return { product, order, events };
}

describe("aplicación transaccional del pago", () => {
  it("aprueba, descuenta una sola vez y avisa solo en la transición", async () => {
    expect((await applyPayment(transaction, database)).paidOrder?.status).toBe("paid");
    expect((await applyPayment(transaction, database)).paidOrder).toBeNull();
    const state = await snapshot();
    expect(state.order.status).toBe("paid");
    expect(state.order.wompiTransactionId).toBe(transaction.id);
    expect(state.order.paidAt).toBeInstanceOf(Date);
    expect(state.product.stock).toBe(3);
    expect(state.events).toHaveLength(1);
  });

  it.each(["DECLINED", "ERROR", "VOIDED"] as const)("aplica %s sin descontar existencias", async (status) => {
    await applyPayment({ ...transaction, status }, database);
    const state = await snapshot();
    expect(state.order.status).toBe(status.toLowerCase());
    expect(state.product.stock).toBe(5);
  });

  it("rechaza monto alterado sin marcar el evento como procesado", async () => {
    await expect(applyPayment({ ...transaction, amount_in_cents: 1 }, database)).rejects.toThrow();
    const state = await snapshot();
    expect(state.order.status).toBe("pending");
    expect(state.product.stock).toBe(5);
    expect(state.events).toHaveLength(0);
  });

  it("revierte todo si un artículo no tiene stock y permite reintentar", async () => {
    await database.insert(schema.products).values({ id: 2, slug: "otro", name: "Otro producto de ejemplo", priceCop: 100, stock: 0 });
    await database.insert(schema.orderItems).values({ orderId: 1, productId: 2, name: "Otro producto de ejemplo", unitPriceCop: 100, quantity: 1 });
    await expect(applyPayment(transaction, database)).rejects.toThrow();
    const state = await snapshot();
    expect(state.order.status).toBe("pending");
    expect(state.product.stock).toBe(5);
    expect(state.events).toHaveLength(0);
    await database.update(schema.products).set({ stock: 1 }).where(eq(schema.products.id, 2));
    expect((await applyPayment(transaction, database)).paidOrder?.status).toBe("paid");
  });

  it("no retrocede un pago aprobado ante un evento atrasado", async () => {
    await applyPayment(transaction, database);
    await applyPayment({ ...transaction, status: "DECLINED" }, database);
    const state = await snapshot();
    expect(state.order.status).toBe("paid");
    expect(state.product.stock).toBe(3);
  });

  it("mantiene la idempotencia si llegan dos confirmaciones simultáneas", async () => {
    await Promise.allSettled([applyPayment(transaction, database), applyPayment(transaction, database)]);
    // Un bloqueo temporal puede exigir reintento, pero nunca duplica el descuento.
    await applyPayment(transaction, database);
    const state = await snapshot();
    expect(state.order.status).toBe("paid");
    expect(state.product.stock).toBe(3);
    expect(state.events).toHaveLength(1);
  });

  it("no reactiva un pedido cancelado ni acepta otra transacción", async () => {
    await database.update(schema.orders).set({ status: "cancelled" }).where(eq(schema.orders.id, 1));
    expect((await applyPayment(transaction, database)).paidOrder).toBeNull();
    expect((await snapshot()).product.stock).toBe(5);
    await database.update(schema.orders).set({ status: "pending", wompiTransactionId: "otro-pago" }).where(eq(schema.orders.id, 1));
    await expect(applyPayment(transaction, database)).rejects.toThrow();
  });
});
