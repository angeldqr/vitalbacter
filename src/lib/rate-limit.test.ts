import { expect, it, vi } from "vitest";
import { createCheckoutLimiter, createRateLimiter, requestIp } from "./rate-limit";

it("limita por clave, expira ventanas y acota la memoria sin evadir límites", () => {
  const allow = createRateLimiter(2, 1000, 2);
  expect(allow("a", 0)).toBe(true);
  expect(allow("a", 1)).toBe(true);
  expect(allow("a", 2)).toBe(false);
  expect(allow("b", 2)).toBe(true);
  expect(allow("c", 2)).toBe(false);
  expect(allow("a", 1000)).toBe(true);
});

it("cuenta solo pedidos creados, permite quince y libera la ventana", async () => {
  const run = createCheckoutLimiter();
  for (let i = 0; i < 20; i++) {
    await expect(run("127.0.0.1", async () => { throw new Error("validación o stock"); }, 0)).rejects.toThrow();
  }
  for (let i = 0; i < 15; i++) expect(await run("127.0.0.1", async () => i, 0)).toBe(i);
  await expect(run("127.0.0.1", async () => 16, 0)).rejects.toThrow(/Demasiados pedidos/);
  expect(await run("127.0.0.2", async () => "otra IP", 0)).toBe("otra IP");
  expect(await run("127.0.0.1", async () => "nueva ventana", 600000)).toBe("nueva ventana");
});

it("sin IP usa un límite global ampliado y lo registra, sin consumir el cupo de otras IP", async () => {
  const logger = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    const run = createCheckoutLimiter({ max: 1, unknownMax: 3 });
    for (let i = 0; i < 3; i++) await run("unknown", async () => i, 0);
    await expect(run("unknown", async () => 4, 0)).rejects.toThrow();
    expect(await run("127.0.0.1", async () => true, 0)).toBe(true);
    expect(logger).toHaveBeenCalledTimes(1);
  } finally { logger.mockRestore(); }
});

it("no rebasa el límite al crear pedidos simultáneamente", async () => {
  const run = createCheckoutLimiter({ max: 2 });
  let created = 0;
  const results = await Promise.allSettled(Array.from({ length: 10 }, () => run("127.0.0.1", async () => ++created, 0)));
  expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(2);
  expect(created).toBe(2);
});

it("rechaza direcciones malformadas", () => {
  expect(requestIp(new Headers({ "x-real-ip": "sin-direccion" }))).toBe("unknown");
  expect(requestIp(new Headers({ "x-real-ip": "127.0.0.1" }))).toBe("127.0.0.1");
});
