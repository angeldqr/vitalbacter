import { z } from "zod";
import { integritySignature } from "../domain/wompi";
import { toCents } from "../domain/cart";
import { wompiKeyMatches } from "../domain/environment";
import type { CheckoutInput } from "../contracts";

export const transactionSchema = z.object({
  id: z.string().min(1).max(128).regex(/^[a-zA-Z0-9_-]+$/),
  reference: z.string().min(1).max(100),
  status: z.enum(["PENDING", "APPROVED", "DECLINED", "VOIDED", "ERROR"]),
  amount_in_cents: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  currency: z.literal("COP"),
  payment_method_type: z.string().max(50).nullish(),
});
export type WompiTransaction = z.infer<typeof transactionSchema>;

export function wompiEnvironment(): "sandbox" | "production" {
  const environment = process.env.WOMPI_ENV ?? "sandbox";
  if (environment !== "sandbox" && environment !== "production") throw new Error("WOMPI_ENV no es válido.");
  return environment;
}

export function checkoutConfiguration() {
  const publicKey = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
  const integritySecret = process.env.WOMPI_INTEGRITY_SECRET;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!publicKey || !integritySecret || !siteUrl) throw new Error("Los pagos no están configurados.");
  const environment = wompiEnvironment();
  if (!wompiKeyMatches("NEXT_PUBLIC_WOMPI_PUBLIC_KEY", publicKey, environment)
    || !wompiKeyMatches("WOMPI_INTEGRITY_SECRET", integritySecret, environment)) {
    throw new Error("Las llaves de Wompi no corresponden al ambiente configurado.");
  }
  const site = new URL(siteUrl);
  if (!["http:", "https:"].includes(site.protocol) || site.username || site.password
    || (wompiEnvironment() === "production" && site.protocol !== "https:")) throw new Error("Revisa la URL del sitio.");
  return { publicKey, integritySecret, siteUrl: site.origin };
}

export function buildCheckoutUrl(reference: string, totalCop: number, customer: CheckoutInput): string {
  const config = checkoutConfiguration();
  const amount = toCents(totalCop);
  const url = new URL("https://checkout.wompi.co/p/");
  url.search = new URLSearchParams({
    "public-key": config.publicKey,
    currency: "COP",
    "amount-in-cents": String(amount),
    reference,
    "signature:integrity": integritySignature(reference, amount, "COP", config.integritySecret),
    "redirect-url": `${config.siteUrl}/pedido/${reference}`,
    "customer-data:email": customer.email,
    "customer-data:full-name": `${customer.firstName} ${customer.lastName}`,
    "customer-data:phone-number": customer.phone,
    "customer-data:legal-id": customer.idNumber,
    "customer-data:legal-id-type": "CC",
  }).toString();
  return url.toString();
}

export async function fetchWompiTransaction(id: string): Promise<WompiTransaction> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw new Error("Identificador de pago no válido.");
  const privateKey = process.env.WOMPI_PRIVATE_KEY;
  if (!privateKey) throw new Error("Falta WOMPI_PRIVATE_KEY.");
  const base = wompiEnvironment() === "production" ? "https://production.wompi.co" : "https://sandbox.wompi.co";
  const response = await fetch(`${base}/v1/transactions/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${privateKey}`, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("No se pudo consultar el pago.");
  const body = await response.json();
  const transaction = transactionSchema.parse(body.data);
  if (transaction.id !== id) throw new Error("El identificador del pago no coincide.");
  return transaction;
}
