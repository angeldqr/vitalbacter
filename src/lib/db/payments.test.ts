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
import { PAYMENT_ALERTS } from "../domain/order-state";
import { markOrderAlertReviewed } from "./order-alerts";
import { writeTransaction } from "./transaction";
import { restoreStock } from "./inventory";
import { purgeUnpaidOrders, UNPAID_RETENTION_MS } from "./checkout";
import { expireUnpaidOrders, PENDING_PAYMENT_MS } from "./order-expiry";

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

  it("registra el pago y alerta sin asignar stock parcial cuando falta un artículo", async () => {
    await database.insert(schema.products).values({ id: 2, slug: "otro", name: "Otro producto de ejemplo", priceCop: 100, stock: 0 });
    await database.insert(schema.orderItems).values({ orderId: 1, productId: 2, name: "Otro producto de ejemplo", unitPriceCop: 100, quantity: 1 });
    const result = await applyPayment(transaction, database);
    expect(result.paidOrder?.status).toBe("paid");
    expect(result.ownerNotice?.message).toBe(PAYMENT_ALERTS.stock);
    const state = await snapshot();
    expect(state.order.status).toBe("paid");
    expect(state.product.stock).toBe(5);
    expect(state.order.alert).toBe(PAYMENT_ALERTS.stock);
    expect(state.events.some((event) => event.id === "wompi:pago-ejemplo:APPROVED")).toBe(true);
    expect((await applyPayment(transaction, database)).ownerNotice).toBeNull();
  });

  it("no retrocede un pago aprobado ante un evento atrasado", async () => {
    await applyPayment(transaction, database);
    await applyPayment({ ...transaction, status: "DECLINED" }, database);
    const state = await snapshot();
    expect(state.order.status).toBe("paid");
    expect(state.product.stock).toBe(3);
  });

  it("mantiene la idempotencia si llegan dos confirmaciones simultáneas", async () => {
    const results = await Promise.all(Array.from({ length: 20 }, () => applyPayment(transaction, database)));
    expect(results.filter((result) => result.paidOrder)).toHaveLength(1);
    const state = await snapshot();
    expect(state.order.status).toBe("paid");
    expect(state.product.stock).toBe(3);
    expect(state.events).toHaveLength(1);
  });

  it.each(["pending", "declined", "error", "voided", "cancelled"] as const)("registra una aprobación desde %s", async (status) => {
    await database.update(schema.orders).set({ status, wompiTransactionId: "rechazo-anterior" }).where(eq(schema.orders.id, 1));
    const result = await applyPayment(transaction, database);
    expect(result.paidOrder?.status).toBe("paid");
    const state = await snapshot();
    expect(state.order.wompiTransactionId).toBe(transaction.id);
    expect(state.product.stock).toBe(3);
    expect(state.order.alert).toBe(status === "cancelled" ? PAYMENT_ALERTS.cancelled : null);
    expect(Boolean(result.ownerNotice)).toBe(status === "cancelled");
  });

  it("un rechazo no asocia su transacción ni bloquea otra aprobación", async () => {
    await applyPayment({ ...transaction, id: "pago-rechazado", status: "DECLINED" }, database);
    expect((await snapshot()).order.wompiTransactionId).toBeNull();
    expect((await applyPayment(transaction, database)).paidOrder?.wompiTransactionId).toBe(transaction.id);
  });

  it.each(["paid", "shipped", "delivered"] as const)("advierte otra aprobación en %s sin cambiar pago, estado ni stock", async (status) => {
    await applyPayment(transaction, database);
    await database.update(schema.orders).set({ status }).where(eq(schema.orders.id, 1));
    const result = await applyPayment({ ...transaction, id: "pago-duplicado" }, database);
    expect(result.paidOrder).toBeNull();
    expect(result.ownerNotice?.transactionId).toBe("pago-duplicado");
    const state = await snapshot();
    expect(state.order.status).toBe(status);
    expect(state.order.wompiTransactionId).toBe(transaction.id);
    expect(state.order.alert).toBe(PAYMENT_ALERTS.duplicate);
    expect(state.product.stock).toBe(3);
    expect((await applyPayment({ ...transaction, id: "pago-duplicado" }, database)).ownerNotice).toBeNull();
  });

  it("anula un pago no enviado y repone stock una sola vez", async () => {
    await applyPayment(transaction, database);
    const result = await applyPayment({ ...transaction, status: "VOIDED" }, database);
    expect(result.ownerNotice?.message).toBe(PAYMENT_ALERTS.voided);
    expect((await snapshot()).order.status).toBe("voided");
    expect((await snapshot()).product.stock).toBe(5);
    expect((await applyPayment({ ...transaction, status: "VOIDED" }, database)).changed).toBe(false);
    expect((await snapshot()).product.stock).toBe(5);
    expect((await applyPayment(transaction, database)).changed).toBe(false);
    expect((await applyPayment({ ...transaction, id: "nuevo-pago" }, database)).paidOrder?.status).toBe("paid");
    expect((await snapshot()).product.stock).toBe(3);
  });

  it.each(["shipped", "delivered"] as const)("avisa de anulación en %s sin reponer ni cambiar el estado", async (status) => {
    await applyPayment(transaction, database);
    await database.update(schema.orders).set({ status }).where(eq(schema.orders.id, 1));
    const result = await applyPayment({ ...transaction, status: "VOIDED" }, database);
    expect(result.ownerNotice?.message).toBe(PAYMENT_ALERTS.shippedVoid);
    expect((await snapshot()).order.status).toBe(status);
    expect((await snapshot()).product.stock).toBe(3);
  });

  it("una anulación de otra transacción no anula el pago actual", async () => {
    await applyPayment(transaction, database);
    await applyPayment({ ...transaction, id: "otro-pago", status: "VOIDED" }, database);
    expect((await snapshot()).order.status).toBe("paid");
    expect((await snapshot()).product.stock).toBe(3);
  });

  it("no inventa stock al anular o cancelar un pago que no tuvo asignación", async () => {
    await database.update(schema.products).set({ stock: 1 });
    await applyPayment(transaction, database);
    expect((await snapshot()).order.alert).toBe(PAYMENT_ALERTS.stock);
    expect(await markOrderAlertReviewed(1, PAYMENT_ALERTS.stock, database)).toBe(true);
    await writeTransaction((tx) => restoreStock(tx, 1, transaction.id), database);
    await applyPayment({ ...transaction, status: "VOIDED" }, database);
    expect((await snapshot()).product.stock).toBe(1);
  });

  it("la reposición manual es idempotente", async () => {
    await applyPayment(transaction, database);
    await writeTransaction((tx) => restoreStock(tx, 1, transaction.id), database);
    await writeTransaction((tx) => restoreStock(tx, 1, transaction.id), database);
    expect((await snapshot()).product.stock).toBe(5);
  });

  it("conserva ambas causas si hay pago tardío y stock insuficiente", async () => {
    await database.update(schema.orders).set({ status: "cancelled" });
    await database.update(schema.products).set({ stock: 0 });
    const result = await applyPayment(transaction, database);
    expect(result.paidOrder?.alert).toContain(PAYMENT_ALERTS.cancelled);
    expect(result.paidOrder?.alert).toContain(PAYMENT_ALERTS.stock);
    expect((await snapshot()).product.stock).toBe(0);
  });

  it("un producto eliminado no oculta el pago", async () => {
    await database.update(schema.orderItems).set({ productId: null });
    expect((await applyPayment(transaction, database)).paidOrder?.alert).toBe(PAYMENT_ALERTS.stock);
  });

  it("recupera un evento antiguo registrado pero no aplicado", async () => {
    await database.update(schema.orders).set({ status: "cancelled" });
    await database.insert(schema.processedEvents).values({ id: "wompi:pago-ejemplo:APPROVED" });
    expect((await applyPayment(transaction, database)).paidOrder?.status).toBe("paid");
    expect((await snapshot()).product.stock).toBe(3);
  });

  it("revisar una alerta solo borra la versión vista y no toca estado ni stock", async () => {
    await database.update(schema.orders).set({ alert: PAYMENT_ALERTS.cancelled });
    expect(await markOrderAlertReviewed(1, PAYMENT_ALERTS.duplicate, database)).toBe(false);
    expect(await markOrderAlertReviewed(1, PAYMENT_ALERTS.cancelled, database)).toBe(true);
    const state = await snapshot();
    expect(state.order.alert).toBeNull();
    expect(state.order.status).toBe("pending");
    expect(state.product.stock).toBe(5);
  });
});

describe("historial del pedido", () => {
  const history = () => database.select().from(schema.orderEvents).orderBy(schema.orderEvents.id);

  it("registra cada intento de pago con medio, monto y transacción, y el cambio de estado", async () => {
    await applyPayment({ ...transaction, id: "intento-rechazado", status: "DECLINED" }, database);
    await applyPayment(transaction, database);
    await applyPayment(transaction, database);
    const events = await history();
    const payments = events.filter((event) => event.type === "payment");
    expect(payments.map((event) => [event.status, event.transactionId, event.amountCop, event.paymentMethod])).toEqual([
      ["DECLINED", "intento-rechazado", 50000, "NEQUI"],
      ["APPROVED", "pago-ejemplo", 50000, "NEQUI"],
    ]);
    expect(events.filter((event) => event.type === "status").map((event) => event.status)).toEqual(["declined", "paid"]);
  });

  it("registra alertas y su revisión", async () => {
    await database.update(schema.products).set({ stock: 1 });
    await applyPayment(transaction, database);
    await markOrderAlertReviewed(1, PAYMENT_ALERTS.stock, database, "Mario");
    const events = await history();
    expect(events.some((event) => event.type === "alert" && event.detail === PAYMENT_ALERTS.stock)).toBe(true);
    expect(events.at(-1)).toMatchObject({ type: "alert_reviewed", actor: "Mario" });
  });

  it("borra a los 30 días solo los pedidos que nunca se pagaron, con sus artículos e historial", async () => {
    const old = new Date(Date.now() - UNPAID_RETENTION_MS - 1000);
    await database.update(schema.orders).set({ createdAt: old }).where(eq(schema.orders.id, 1));
    await database.insert(schema.orderEvents).values({ orderId: 1, type: "created", detail: "Creado", actor: "Tienda" });
    await database.insert(schema.orders).values({
      id: 2, reference: "VB-PAGADO", status: "delivered", firstName: "Cliente", lastName: "de ejemplo",
      email: "ejemplo@correo.com", phone: "3000000000", idNumber: "00000000", department: "Atlántico",
      city: "Barranquilla", address: "Dirección de ejemplo", subtotalCop: 50000, totalCop: 50000,
      dataConsentAt: old, paidAt: old, createdAt: old,
    });
    expect(await writeTransaction((tx) => purgeUnpaidOrders(tx), database)).toBe(1);
    const remaining = await database.select().from(schema.orders);
    expect(remaining.map((order) => order.id)).toEqual([2]);
    expect(await database.select().from(schema.orderItems)).toHaveLength(0);
    expect(await history()).toHaveLength(0);
  });
});

describe("cierre automático por falta de pago", () => {
  it("cierra los pendientes vencidos y deja intactos los recientes", async () => {
    const old = new Date(Date.now() - PENDING_PAYMENT_MS - 1000);
    await database.update(schema.orders).set({ createdAt: old }).where(eq(schema.orders.id, 1));
    expect(await expireUnpaidOrders(Date.now(), database)).toBe(1);
    const [order] = await database.select().from(schema.orders);
    expect(order.status).toBe("expired");
    const events = await database.select().from(schema.orderEvents).orderBy(schema.orderEvents.id);
    expect(events.some((event) => event.type === "status" && event.status === "expired")).toBe(true);
    expect(await expireUnpaidOrders(Date.now(), database)).toBe(0);
  });

  it("no cierra un pedido que todavía está dentro de los 10 minutos", async () => {
    await database.update(schema.orders).set({ createdAt: new Date() }).where(eq(schema.orders.id, 1));
    expect(await expireUnpaidOrders(Date.now(), database)).toBe(0);
    const [order] = await database.select().from(schema.orders);
    expect(order.status).toBe("pending");
  });

  it("si el pago llega después del cierre, el pedido queda pagado con alerta", async () => {
    await database.update(schema.orders).set({ status: "expired" }).where(eq(schema.orders.id, 1));
    const result = await applyPayment(transaction, database);
    expect(result.paidOrder?.status).toBe("paid");
    expect(result.ownerNotice?.message).toBe(PAYMENT_ALERTS.expired);
    const [order] = await database.select().from(schema.orders);
    expect(order.alert).toBe(PAYMENT_ALERTS.expired);
    expect(order.paidAt).toBeInstanceOf(Date);
  });
});
