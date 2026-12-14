import type { Order } from "../contracts";
import { sendEmail } from "./email";
import { sendTelegram } from "./telegram";
import { sendOwnerWhatsApp } from "./whatsapp";
import { createHash } from "node:crypto";

type Channel = { name: string; send: () => Promise<void> };
export type NoticeItem = { name: string; quantity: number; unitPriceCop: number };

const ENVIO = "El valor del envío va por cuenta del cliente y se paga contra entrega a InterRapidísimo, al recibir el paquete.";
const money = (value: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
const adminLink = (order: Order) => (site() && order.id ? `${site()}/admin/pedidos/${order.id}` : "");
const orderLink = (order: Order) => (site() ? `${site()}/pedido/${order.reference}` : "");
const itemLines = (items: NoticeItem[]) => items.map((item) => `- ${item.quantity} × ${item.name}: ${money(item.unitPriceCop * item.quantity)}`).join("\n");

async function deliver(channels: Channel[]) {
  const results = await Promise.allSettled(channels.map((channel) => Promise.resolve().then(channel.send)));
  results.forEach((result, index) => {
    if (result.status === "rejected") console.error("avisos: canal no disponible", { channel: channels[index].name });
  });
}

export async function notifyPaidOrder(order: Order, items: NoticeItem[] = []): Promise<void> {
  const total = money(order.totalCop);
  const review = order.alert ? `ATENCIÓN: ${order.alert}. Revisa la alerta antes de despachar.` : "Prepara el despacho y registra la guía en el panel.";
  // Telegram y WhatsApp salen de la plataforma: llevan solo lo necesario, sin datos de contacto del cliente.
  const summary = [`Pedido pagado: ${order.reference}`, `Total: ${total}`, `Destino: ${order.city}, ${order.department}`, review, adminLink(order)]
    .filter(Boolean).join("\n");
  // El correo del dueño lleva los datos completos para preparar la guía y contactar al comprador.
  const ownerText = [
    `Nuevo pedido pagado: ${order.reference}`, "",
    `Total pagado: ${total}`,
    `Medio de pago: ${order.paymentMethod ?? "Wompi"}`,
    `Transacción Wompi: ${order.wompiTransactionId ?? "sin dato"}`, "",
    items.length ? `Productos:\n${itemLines(items)}\n` : "",
    "Cliente:",
    `- Nombre: ${order.firstName} ${order.lastName}`,
    `- Cédula: ${order.idNumber}`,
    `- Celular: ${order.phone}`,
    `- Correo: ${order.email}`, "",
    "Entrega:",
    `- Dirección: ${order.address}`,
    `- Municipio: ${order.city}, ${order.department}`,
    `- Notas: ${order.notes || "sin notas"}`, "",
    review,
    adminLink(order) ? `Ver en el panel: ${adminLink(order)}` : "",
  ].filter((line, index, lines) => line !== "" || lines[index - 1] !== "").join("\n");
  const clientText = [
    `Hola, ${order.firstName}:`, "",
    `Recibimos el pago de tu pedido ${order.reference} por ${total}.`,
    items.length ? `\n${itemLines(items)}\n` : "",
    `Lo enviaremos a ${order.address}, ${order.city} (${order.department}). Llega entre 3 y 5 días hábiles.`,
    ENVIO,
    "Te escribiremos con el número de guía cuando despachemos tu pedido.",
    orderLink(order) ? `Consulta el estado aquí: ${orderLink(order)}` : "", "",
    "Gracias por tu compra.", "Vital Bacter",
  ].filter((line, index, lines) => line !== "" || lines[index - 1] !== "").join("\n");
  const key = `${order.reference}-${order.wompiTransactionId ?? "paid"}`;
  await deliver([
    { name: "email-owner", send: () => sendEmail(process.env.OWNER_EMAIL ?? "", `Nuevo pedido pagado ${total} | ${order.city}`, ownerText, `${key}-paid-owner`) },
    { name: "email-customer", send: () => sendEmail(order.email, "Pago recibido | Vital Bacter", clientText, `${key}-paid-customer`) },
    { name: "telegram", send: () => sendTelegram(summary) },
    { name: "whatsapp-owner", send: () => sendOwnerWhatsApp(summary) },
  ]);
}

export async function notifyOrderAlert(order: Order, message: string, transactionId: string): Promise<void> {
  const summary = [`Revisión de pedido: ${order.reference}`, message, `Transacción: ${transactionId}`,
    "Revisa el panel y el pago en Wompi antes de continuar.", adminLink(order)].filter(Boolean).join("\n");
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
    [
      `Hola, ${order.firstName}:`, "",
      `Despachamos tu pedido ${order.reference} por InterRapidísimo.`,
      ...(order.trackingNumber
        ? [`Número de guía: ${order.trackingNumber}`, "Puedes rastrearlo en interrapidisimo.com con ese número."]
        : ["Si necesitas el número de guía, respóndenos este correo o escríbenos por WhatsApp."]),
      "Llega entre 3 y 5 días hábiles, según el destino.",
      ENVIO,
      "Al recibirlo, revisa que el frasco tenga el sello de seguridad intacto.", "",
      "Vital Bacter",
    ].join("\n"),
    `${order.reference}-shipped-customer`,
  ) }]);
}
