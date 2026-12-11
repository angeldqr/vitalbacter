import { isIP } from "node:net";
import { withWriteLock } from "./db/write-lock";

type Entry = { count: number; reset: number };

/** Con la memoria llena se descartan las entradas más antiguas: nunca se bloquea a todos los visitantes nuevos. */
function makeRoom(entries: Map<string, Entry>, capacity: number) {
  while (entries.size >= capacity) {
    const oldest = entries.keys().next().value;
    if (oldest === undefined) break;
    entries.delete(oldest);
  }
}

export function createRateLimiter(max: number, windowMs: number, capacity = 10000) {
  const entries = new Map<string, Entry>();
  return (key: string, now = Date.now()): boolean => {
    for (const [entryKey, value] of entries) {
      if (value.reset <= now) entries.delete(entryKey);
    }
    const entry = entries.get(key);
    if (entry) {
      if (entry.count >= max) return false;
      entry.count++;
      return true;
    }
    makeRoom(entries, capacity);
    entries.set(key, { count: 1, reset: now + windowMs });
    return true;
  };
}

/** Una conexión IPv6 controla al menos un bloque /64: se limita por bloque y no por dirección. */
export function ipKey(ip: string): string {
  if (isIP(ip) !== 6) return ip;
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...left, ...Array(8 - left.length - right.length).fill("0"), ...right] : left;
  return `${groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

// El proxy inverso debe reemplazar estos encabezados, nunca conservar los del visitante.
export function requestIp(headers: Pick<Headers, "get">): string {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ipKey(ip) : "unknown";
}

export class CheckoutRateLimitError extends Error {
  constructor() { super("Demasiados pedidos. Espera unos minutos antes de volver a intentar."); }
}

export function createCheckoutLimiter({ max = 15, unknownMax = 150, windowMs = 10 * 60 * 1000, capacity = 10000 } = {}) {
  const entries = new Map<string, { count: number; reset: number }>();
  return async <T>(ip: string, create: () => Promise<T>, now = Date.now()): Promise<T> => withWriteLock(async () => {
    for (const [key, value] of entries) if (value.reset <= now) entries.delete(key);
    const unknown = ip === "unknown";
    const key = unknown ? "no-ip-global" : ip;
    const entry = entries.get(key);
    if ((entry?.count ?? 0) >= (unknown ? unknownMax : max)) throw new CheckoutRateLimitError();
    if (!entry) makeRoom(entries, capacity);
    if (unknown && !entry) console.warn("checkout: IP no disponible; se aplica un límite global ampliado");
    const result = await create();
    entries.set(key, { count: (entry?.count ?? 0) + 1, reset: entry?.reset ?? now + windowMs });
    return result;
  });
}

export const runCheckout = createCheckoutLimiter();
export const allowReconciliation = createRateLimiter(10, 60 * 1000);
