import { createHash } from "node:crypto";
import { z } from "zod";
import { after } from "next/server";
import { revalidateTag } from "next/cache";
import { eventIsFresh, verifyEventChecksum } from "@/lib/domain/wompi";
import { applyPayment, PaymentConflict } from "@/lib/db/payments";
import { fetchWompiTransaction, transactionSchema, wompiEnvironment } from "@/lib/wompi/client";
import { paymentNotifications, runPaymentEffects } from "@/lib/notify/payment-effects";
import { BodyTooLarge, readLimitedBody } from "@/lib/http/body";

const eventSchema = z.object({
  event: z.string(),
  environment: z.enum(["test", "prod"]),
  data: z.record(z.string(), z.unknown()),
  timestamp: z.number().int().nonnegative(),
  signature: z.object({ properties: z.array(z.string().max(200)).min(1).max(50), checksum: z.string().optional() }),
});

export async function POST(request: Request) {
  if (!process.env.WOMPI_EVENTS_SECRET) return Response.json({ error: "Servicio no configurado." }, { status: 503 });
  let raw: string;
  try {
    raw = new TextDecoder().decode(await readLimitedBody(request, 65536));
  } catch (error) {
    return Response.json({ error: "No se pudo leer el evento." }, { status: error instanceof BodyTooLarge ? 413 : 400 });
  }
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return Response.json({ error: "JSON no válido." }, { status: 400 }); }
  const parsed = eventSchema.safeParse(value);
  if (!parsed.success || !verifyEventChecksum(parsed.data, process.env.WOMPI_EVENTS_SECRET, request.headers.get("x-event-checksum"))) {
    return Response.json({ error: "Firma no válida." }, { status: 401 });
  }
  const event = parsed.data;
  if (!eventIsFresh(event.timestamp)) return Response.json({ error: "Evento vencido." }, { status: 401 });
  if (event.environment !== (wompiEnvironment() === "production" ? "prod" : "test")) {
    return Response.json({ error: "Ambiente no válido." }, { status: 401 });
  }
  if (event.event !== "transaction.updated") return Response.json({ ok: true });
  const payment = transactionSchema.safeParse(event.data.transaction);
  if (!payment.success) return Response.json({ error: "Pago no válido." }, { status: 422 });
  try {
    // La firma habitual no cubre referencia ni moneda. La consulta evita reasignar un pago firmado a otro pedido.
    const bound = ["transaction.reference", "transaction.currency"].every((key) => event.signature.properties.includes(key));
    const transaction = bound ? payment.data : await fetchWompiTransaction(payment.data.id);
    if (transaction.reference !== payment.data.reference || transaction.amount_in_cents !== payment.data.amount_in_cents) {
      throw new PaymentConflict("El pago no coincide con su consulta.");
    }
    const result = await applyPayment(transaction);
    after(() => runPaymentEffects(result, {
      ...paymentNotifications, revalidate: () => revalidateTag("products", { expire: 0 }),
    }));
    return Response.json({ ok: true });
  } catch (error) {
    // Solo se registra un identificador opaco; nunca el cuerpo con datos del cliente.
    const eventCode = createHash("sha256").update(payment.data.id).digest("hex").slice(0, 12);
    console.error("wompi: evento sin aplicar", { eventCode, conflict: error instanceof PaymentConflict });
    return Response.json({ error: "No se pudo aplicar el pago." }, { status: error instanceof PaymentConflict ? 409 : 503 });
  }
}
