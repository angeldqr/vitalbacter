import type { Order } from "../contracts";
import { sendEmail } from "./email";
import { sendTelegram } from "./telegram";
import { sendOwnerWhatsApp } from "./whatsapp";
import { createHash } from "node:crypto";

type Channel = { name: string; send: () => Promise<void> };

async function deliver(channels: Channel[]) {
  const results = await Promise.allSettled(channels.map((channel) => Promise.resolve().then(channel.send)));
  results.forEach((result, index) => {
    if (result.status === "rejected") console.error("avisos: canal no disponible", { channel: channels[index].name });
  });
}

export async function notifyPaidOrder(order: Order): Promise<void> {
  const total = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(order.totalCop);
  const summary = `Pedido pagado: ${order.reference}\nProductos: ${total}\nDestino: ${order.city}\n${order.alert ? "Revisa la alerta del pedido antes de enviarlo." : "Revisa el panel para preparar el envío."} El flete es contra entrega.`;
  const clientText = `Recibimos el pago de tu pedido ${order.reference} por ${total}.\nEl flete se paga contra entrega a InterRapidísimo. Te avisaremos por correo cuando despachemos tu pedido.\nConserva esta referencia para consultar su estado.`;
  await deliver([
    { name: "email-owner", send: () => sendEmail(process.env.OWNER_EMAIL ?? "", "Nuevo pedido pagado", summary, `${order.reference}-${order.wompiTransactionId ?? "paid"}-paid-owner`) },
    { name: "email-customer", send: () => sendEmail(order.email, "Pago recibido | Vital Bacter", clientText, `${order.reference}-${order.wompiTransactionId ?? "paid"}-paid-customer`) },
    { name: "telegram", send: () => sendTelegram(summary) },
    { name: "whatsapp-owner", send: () => sendOwnerWhatsApp(summary) },
  ]);
}

export async function notifyOrderAlert(order: Order, message: string, transactionId: string): Promise<void> {
  const summary = `Revisión de pedido: ${order.reference}\n${message}\nTransacción: ${transactionId}\nRevisa el panel y el pago en Wompi antes de continuar.`;
  const key = createHash("sha256").update(`${order.reference}:${transactionId}:${message}`).digest("hex");
  await deliver([
    { name: "email-owner-alert", send: () => sendEmail(process.env.OWNER_EMAIL ?? "", "Pedido requiere revisión | Vital Bacter", summary, `order-alert-${key}`) },
    { name: "telegram-alert", send: () => sendTelegram(summary) },
    { name: "whatsapp-owner-alert", send: () => sendOwnerWhatsApp(summary) },
  ]);
}

export async function notifyShippedOrder(order: Order): Promise<void> {
  await deliver([{ name: "email-customer-shipped", send: () => sendEmail(
    order.email, "Tu pedido fue enviado | Vital Bacter",
    `Despachamos tu pedido ${order.reference} por InterRapidísimo.\nNúmero de guía: ${order.trackingNumber}.\nEl flete se paga al recibir el paquete.`,
    `${order.reference}-shipped-customer`,
  ) }]);
}
