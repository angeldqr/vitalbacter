import { afterEach, expect, it, vi } from "vitest";
import { notifyOrderAlert, notifyPaidOrder } from "./index";
import type { Order } from "../contracts";

const { send, sendMail } = vi.hoisted(() => ({ send: vi.fn(async () => ({ error: null })), sendMail: vi.fn(async () => ({})) }));
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));
vi.mock("nodemailer", () => ({ default: { createTransport: () => ({ sendMail }) } }));

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
const order = { reference: "VB-EJEMPLO", totalCop: 25000, email: "ejemplo@correo.com", city: "Barranquilla" } as Order;

const CHANNEL_KEYS = ["RESEND_API_KEY", "EMAIL_FROM", "SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "CALLMEBOT_PHONE", "CALLMEBOT_APIKEY"];

it("usa SMTP (Gmail) cuando está configurado y manda al dueño los datos para despachar", async () => {
  for (const key of CHANNEL_KEYS) vi.stubEnv(key, "");
  vi.stubEnv("SMTP_HOST", "smtp.ejemplo.com");
  vi.stubEnv("SMTP_USER", "ejemplo@correo.com");
  vi.stubEnv("SMTP_PASSWORD", "clave-de-aplicacion");
  vi.stubEnv("EMAIL_FROM", "Vital Bacter <ejemplo@correo.com>");
  vi.stubEnv("OWNER_EMAIL", "ejemplo+dueno@correo.com");
  const full = { ...order, id: 7, firstName: "Ana", lastName: "Pérez", idNumber: "12345678", phone: "3000000000",
    address: "Calle de ejemplo 1", department: "Atlántico", paymentMethod: "NEQUI" } as Order;
  await notifyPaidOrder(full, [{ name: "Spray", quantity: 2, unitPriceCop: 12500 }]);
  expect(send).not.toHaveBeenCalled();
  expect(sendMail).toHaveBeenCalledTimes(2);
  const owner = sendMail.mock.calls.map((call) => (call as unknown[])[0] as { to: string; text: string }).find((mail) => mail.to === "ejemplo+dueno@correo.com");
  expect(owner?.text).toContain("Cédula: 12345678");
  expect(owner?.text).toContain("Calle de ejemplo 1");
  expect(owner?.text).toContain("2 × Spray");
  expect(owner?.text).not.toMatch(/flete/i);
});

it("usa Resend cuando hay clave, aunque SMTP también esté configurado", async () => {
  for (const key of CHANNEL_KEYS) vi.stubEnv(key, "");
  vi.stubEnv("RESEND_API_KEY", "credencial-de-prueba");
  vi.stubEnv("SMTP_HOST", "smtp.ejemplo.com");
  vi.stubEnv("SMTP_USER", "ejemplo@correo.com");
  vi.stubEnv("SMTP_PASSWORD", "clave-de-aplicacion");
  vi.stubEnv("EMAIL_FROM", "Vital Bacter <pedidos@ejemplo.com>");
  vi.stubEnv("OWNER_EMAIL", "ejemplo+dueno@correo.com");
  await notifyOrderAlert(order, "Revisión de prueba", "transaccion-1");
  expect(sendMail).not.toHaveBeenCalled();
  expect(send).toHaveBeenCalledWith(expect.objectContaining({ from: "Vital Bacter <pedidos@ejemplo.com>" }), expect.anything());
});

it("no hace llamadas sin credenciales", async () => {
  for (const key of CHANNEL_KEYS) vi.stubEnv(key, "");
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  await notifyPaidOrder(order);
  expect(send).not.toHaveBeenCalled();
  expect(fetcher).not.toHaveBeenCalled();
});

it("envía alertas solo al dueño por los tres canales, nunca al comprador", async () => {
  vi.stubEnv("RESEND_API_KEY", "credencial-de-prueba");
  vi.stubEnv("EMAIL_FROM", "ejemplo@correo.com");
  vi.stubEnv("OWNER_EMAIL", "ejemplo+dueno@correo.com");
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "token-de-prueba");
  vi.stubEnv("TELEGRAM_CHAT_ID", "chat-de-prueba");
  vi.stubEnv("CALLMEBOT_PHONE", "3000000000");
  vi.stubEnv("CALLMEBOT_APIKEY", "clave-de-prueba");
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ ok: true })));
  await notifyOrderAlert(order, "Pago duplicado: revisar devolución en Wompi", "segundo-pago");
  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: "ejemplo+dueno@correo.com", text: expect.stringContaining("segundo-pago") }), expect.anything());
  expect(fetch).toHaveBeenCalledTimes(2);
});

it("aísla fallos y WhatsApp solo usa el teléfono del dueño", async () => {
  vi.stubEnv("RESEND_API_KEY", "credencial-de-prueba");
  vi.stubEnv("EMAIL_FROM", "ejemplo@correo.com");
  vi.stubEnv("OWNER_EMAIL", "ejemplo@correo.com");
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "token-de-prueba");
  vi.stubEnv("TELEGRAM_CHAT_ID", "chat-de-prueba");
  vi.stubEnv("CALLMEBOT_PHONE", "3000000000");
  vi.stubEnv("CALLMEBOT_APIKEY", "clave-de-prueba");
  const fetcher = vi.fn(async (input: RequestInfo | URL) => { void input; throw new Error("sin conexión"); });
  vi.stubGlobal("fetch", fetcher);
  const logger = vi.spyOn(console, "error").mockImplementation(() => {});
  await expect(notifyPaidOrder(order)).resolves.toBeUndefined();
  expect(send).toHaveBeenCalledTimes(2);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(logger).toHaveBeenCalledTimes(2);
  const url = fetcher.mock.calls.find((args) => String(args[0]).includes("callmebot"))?.[0];
  expect(new URL(String(url)).searchParams.get("phone")).toBe("3000000000");
  logger.mockRestore();
});
