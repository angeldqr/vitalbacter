"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { entityIdSchema, productSchema, reviewSchema, shipmentSchema } from "@/lib/admin/schemas";
import type { AdminResult } from "@/lib/admin/presentation";
import { db } from "@/lib/db";
import { orders, orderItems, products, reviews, settings, shipmentProofs } from "@/lib/db/schema";
import { assertAdminTransition } from "@/lib/domain/order-state";
import { DomainError } from "@/lib/domain/errors";
import { after } from "next/server";
import { notifyShippedOrder } from "@/lib/notify";
import { withWriteLock } from "@/lib/db/write-lock";
import { writeTransaction } from "@/lib/db/transaction";
import { restoreStock } from "@/lib/db/inventory";
import { markOrderAlertReviewed } from "@/lib/db/order-alerts";
import { recordOrderEvent } from "@/lib/db/order-events";

function failure(error: unknown): AdminResult {
  if (error instanceof z.ZodError) return { ok: false, message: error.issues[0]?.message ?? "Revisa los datos." };
  if (error instanceof DomainError) return { ok: false, message: error.message };
  console.error("admin: no se pudo guardar el cambio");
  return { ok: false, message: "No se pudo guardar. Revisa los datos y que el identificador no esté repetido." };
}
function values(form: FormData) {
  return { ...Object.fromEntries(form), active: form.get("active") === "on", published: form.get("published") === "on" };
}
function optionalId(form: FormData) {
  return form.get("id") ? entityIdSchema.parse(form.get("id")) : null;
}

export async function saveProduct(form: FormData): Promise<AdminResult> {
  await requireAdmin();
  try {
    const data = productSchema.parse(values(form));
    const id = optionalId(form);
    const value = { ...data, imagePath: data.imagePath || null };
    await withWriteLock(async () => {
      if (id) {
        const rows = await db.update(products).set(value).where(eq(products.id, id)).returning({ id: products.id });
        if (!rows.length) throw new DomainError("El producto ya no existe.");
      } else await db.insert(products).values(value);
    });
    updateTag("products");
    revalidatePath("/admin/productos");
    return { ok: true, message: "Producto guardado.", destination: "/admin/productos" };
  } catch (error) { return failure(error); }
}

/** Borra un producto del catálogo. Los pedidos anteriores conservan nombre y precio. */
export async function deleteProduct(form: FormData): Promise<AdminResult> {
  await requireAdmin();
  try {
    const id = entityIdSchema.parse(form.get("id"));
    await withWriteLock(async () => {
      const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, id)).limit(1);
      if (!product) throw new DomainError("El producto ya no existe.");
      // La conexión no activa las claves foráneas de SQLite: se desvinculan los ítems antes de borrar.
      await db.update(orderItems).set({ productId: null }).where(eq(orderItems.productId, id));
      await db.delete(products).where(eq(products.id, id));
    });
    updateTag("products");
    revalidatePath("/admin/productos");
    return { ok: true, message: "Producto eliminado.", destination: "/admin/productos" };
  } catch (error) { return failure(error); }
}

export async function saveReview(form: FormData): Promise<AdminResult> {
  await requireAdmin();
  try {
    const data = reviewSchema.parse(values(form));
    const id = optionalId(form);
    const value = { ...data, imagePath: data.imagePath || null, city: data.city || null };
    await withWriteLock(async () => {
      if (id) {
        const rows = await db.update(reviews).set(value).where(eq(reviews.id, id)).returning({ id: reviews.id });
        if (!rows.length) throw new DomainError("La reseña ya no existe.");
      } else await db.insert(reviews).values(value);
    });
    updateTag("reviews");
    revalidatePath("/admin/resenas");
    return { ok: true, message: "Reseña guardada." };
  } catch (error) { return failure(error); }
}

export async function saveShipment(form: FormData): Promise<AdminResult> {
  await requireAdmin();
  try {
    const data = shipmentSchema.parse(values(form));
    const id = optionalId(form);
    const value = { ...data, city: data.city || null };
    await withWriteLock(async () => {
      if (id) {
        const rows = await db.update(shipmentProofs).set(value).where(eq(shipmentProofs.id, id)).returning({ id: shipmentProofs.id });
        if (!rows.length) throw new DomainError("El comprobante ya no existe.");
      } else await db.insert(shipmentProofs).values(value);
    });
    updateTag("shipments");
    revalidatePath("/admin/envios");
    return { ok: true, message: "Comprobante guardado." };
  } catch (error) { return failure(error); }
}

const actorOf = (session: Awaited<ReturnType<typeof requireAdmin>>) => session.user.name || session.user.email || "Administración";

export async function changeOrderStatus(form: FormData): Promise<AdminResult> {
  const session = await requireAdmin();
  try {
    const input = z.object({
      id: entityIdSchema, status: z.enum(["shipped", "delivered", "cancelled"]),
      trackingNumber: z.string().trim().max(100).regex(/^[a-zA-Z0-9 -]*$/, "Revisa el número de guía."),
      refundConfirmed: z.boolean(),
    }).parse({ ...Object.fromEntries(form), refundConfirmed: form.get("refundConfirmed") === "on" });
    const result = await writeTransaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, input.id)).limit(1);
      if (!order) throw new DomainError("Pedido no encontrado.");
      assertAdminTransition(order.status, input.status);
      if (order.status === "paid" && input.status === "cancelled") {
        if (!input.refundConfirmed) throw new DomainError("Confirma primero la devolución del dinero en Wompi.");
        if (order.wompiTransactionId) await restoreStock(tx, order.id, order.wompiTransactionId);
      }
      const [updated] = await tx.update(orders).set({
        status: input.status,
        ...(input.status === "shipped" ? { trackingNumber: input.trackingNumber || null } : {}),
      }).where(and(eq(orders.id, order.id), eq(orders.status, order.status))).returning();
      if (!updated) throw new DomainError("El pedido cambió. Recarga la página.");
      const detail = input.status === "shipped"
        ? `Pedido enviado.${input.trackingNumber ? ` Guía: ${input.trackingNumber}.` : " Sin número de guía."}`
        : input.status === "delivered" ? "Pedido marcado como entregado."
          : order.status === "paid" ? "Pedido cancelado; se confirmó la devolución del dinero en Wompi." : "Pedido cancelado.";
      await recordOrderEvent(tx, { orderId: order.id, type: "status", status: input.status, detail, actor: actorOf(session) });
      return updated;
    });
    if (result.status === "shipped") after(() => notifyShippedOrder(result));
    updateTag("products");
    revalidatePath("/admin");
    revalidatePath(`/admin/pedidos/${input.id}`);
    return { ok: true, message: "Estado del pedido actualizado." };
  } catch (error) { return failure(error); }
}

export async function saveSettings(form: FormData): Promise<AdminResult> {
  await requireAdmin();
  try {
    const input = z.object({
      whatsapp: z.string().trim().regex(/^(?:57)?3\d{9}$|^$/, "Usa un celular colombiano o deja vacío."),
      contactText: z.string().trim().max(1000),
    }).parse(Object.fromEntries(form));
    await writeTransaction(async (tx) => {
      for (const [key, value] of Object.entries(input)) {
        await tx.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
      }
    });
    updateTag("settings");
    revalidatePath("/admin/ajustes");
    return { ok: true, message: "Ajustes guardados." };
  } catch (error) { return failure(error); }
}

export async function addOrderNote(form: FormData): Promise<AdminResult> {
  const session = await requireAdmin();
  try {
    const input = z.object({
      id: entityIdSchema,
      note: z.string().trim().min(1, "Escribe la nota.").max(2000, "La nota puede tener hasta 2000 caracteres."),
    }).parse(Object.fromEntries(form));
    await writeTransaction(async (tx) => {
      const [order] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.id, input.id)).limit(1);
      if (!order) throw new DomainError("Pedido no encontrado.");
      await recordOrderEvent(tx, { orderId: order.id, type: "note", detail: input.note, actor: actorOf(session) });
    });
    revalidatePath(`/admin/pedidos/${input.id}`);
    return { ok: true, message: "Nota guardada en el historial." };
  } catch (error) { return failure(error); }
}

const CONTACT_LABELS = { whatsapp: "WhatsApp", call: "llamada", email: "correo" } as const;

/** Deja constancia de que el dueño abrió un canal para contactar al comprador. */
export async function logOrderContact(id: number, channel: keyof typeof CONTACT_LABELS, topic: string): Promise<AdminResult> {
  const session = await requireAdmin();
  try {
    const input = z.object({
      id: entityIdSchema, channel: z.enum(["whatsapp", "call", "email"]), topic: z.string().trim().min(1).max(120),
    }).parse({ id, channel, topic });
    await writeTransaction(async (tx) => {
      const [order] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.id, input.id)).limit(1);
      if (!order) throw new DomainError("Pedido no encontrado.");
      await recordOrderEvent(tx, {
        orderId: order.id, type: "contact", detail: `Contacto por ${CONTACT_LABELS[input.channel]}: ${input.topic}.`, actor: actorOf(session),
      });
    });
    revalidatePath(`/admin/pedidos/${input.id}`);
    return { ok: true, message: "Contacto registrado." };
  } catch (error) { return failure(error); }
}

export async function reviewOrderAlert(form: FormData): Promise<AdminResult> {
  const session = await requireAdmin();
  try {
    const input = z.object({ id: entityIdSchema, alert: z.string().min(1).max(4000) }).parse(Object.fromEntries(form));
    if (!await markOrderAlertReviewed(input.id, input.alert, undefined, actorOf(session))) throw new DomainError("La alerta cambió. Recarga el pedido antes de revisarla.");
    revalidatePath("/admin");
    revalidatePath(`/admin/pedidos/${input.id}`);
    return { ok: true, message: "Alerta marcada como revisada." };
  } catch (error) { return failure(error); }
}
