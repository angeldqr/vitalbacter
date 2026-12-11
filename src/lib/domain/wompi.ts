import { createHash, timingSafeEqual } from "node:crypto";

export function integritySignature(reference: string, amountInCents: number, currency: string, secret: string): string {
  if (!secret) throw new Error("Falta el secreto de integridad.");
  return createHash("sha256").update(`${reference}${amountInCents}${currency}${secret}`).digest("hex");
}

export type SignedEvent = {
  data: Record<string, unknown>;
  timestamp: number;
  signature: { properties: string[]; checksum?: string };
};

function propertyValue(data: unknown, path: string): string | null {
  let value = data;
  for (const part of path.split(".")) {
    if (["__proto__", "prototype", "constructor"].includes(part) || !value || typeof value !== "object"
      || !Object.hasOwn(value, part)) return null;
    value = (value as Record<string, unknown>)[part];
  }
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" ? value : null;
}

/** Wompi reintenta un evento hasta 24 h después; pasado un margen amplio, se trata como una repetición vieja. */
export const EVENT_MAX_AGE_SECONDS = 48 * 60 * 60;
export function eventIsFresh(timestamp: number, nowMs = Date.now()): boolean {
  return Math.abs(nowMs / 1000 - timestamp) <= EVENT_MAX_AGE_SECONDS;
}

export function verifyEventChecksum(event: SignedEvent, secret: string, headerChecksum?: string | null): boolean {
  const checksum = headerChecksum ?? event.signature.checksum;
  if (!secret || !checksum || !/^[a-f\d]{64}$/i.test(checksum) || !Number.isSafeInteger(event.timestamp)) return false;
  const properties = event.signature.properties;
  if (!properties.length || properties.length > 50 || new Set(properties).size !== properties.length) return false;
  // Estos campos deben estar autenticados antes de modificar un pago.
  if (!["transaction.id", "transaction.status", "transaction.amount_in_cents"].every((key) => properties.includes(key))) return false;
  const values = properties.map((path) => propertyValue(event.data, path));
  if (values.some((value) => value === null)) return false;
  const expected = createHash("sha256").update(`${values.join("")}${event.timestamp}${secret}`).digest();
  return timingSafeEqual(expected, Buffer.from(checksum, "hex"));
}
