import { isIP } from "node:net";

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

export const allowCheckout = createRateLimiter(5, 10 * 60 * 1000);
export const allowReconciliation = createRateLimiter(10, 60 * 1000);
