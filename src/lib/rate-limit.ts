import { isIP } from "node:net";
import { withWriteLock } from "./db/write-lock";

export function createRateLimiter(max: number, windowMs: number, capacity = 10000) {
  const entries = new Map<string, { count: number; reset: number }>();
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
    if (entries.size >= capacity) return false;
    entries.set(key, { count: 1, reset: now + windowMs });
    return true;
  };
}

// El proxy inverso debe reemplazar estos encabezados, nunca conservar los del visitante.
export function requestIp(headers: Pick<Headers, "get">): string {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ip : "unknown";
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
    if ((entry?.count ?? 0) >= (unknown ? unknownMax : max) || (!entry && entries.size >= capacity)) {
      throw new CheckoutRateLimitError();
    }
    if (unknown && !entry) console.warn("checkout: IP no disponible; se aplica un límite global ampliado");
    const result = await create();
    entries.set(key, { count: (entry?.count ?? 0) + 1, reset: entry?.reset ?? now + windowMs });
    return result;
  });
}

export const runCheckout = createCheckoutLimiter();
export const allowReconciliation = createRateLimiter(10, 60 * 1000);
