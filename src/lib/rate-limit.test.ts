import { expect, it } from "vitest";
import { createRateLimiter, requestIp } from "./rate-limit";

it("limita por clave, expira ventanas y acota la memoria sin evadir límites", () => {
  const allow = createRateLimiter(2, 1000, 2);
  expect(allow("a", 0)).toBe(true);
  expect(allow("a", 1)).toBe(true);
  expect(allow("a", 2)).toBe(false);
  expect(allow("b", 2)).toBe(true);
  expect(allow("c", 2)).toBe(false);
  expect(allow("a", 1000)).toBe(true);
});

it("rechaza direcciones malformadas", () => {
  expect(requestIp(new Headers({ "x-real-ip": "sin-direccion" }))).toBe("unknown");
  expect(requestIp(new Headers({ "x-real-ip": "127.0.0.1" }))).toBe("127.0.0.1");
});
