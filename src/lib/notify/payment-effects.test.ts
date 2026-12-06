import { afterEach, expect, it, vi } from "vitest";
import { runPaymentEffects } from "./payment-effects";
import type { Order } from "../contracts";

afterEach(() => vi.restoreAllMocks());
const order = { id: 1, reference: "VB-EJEMPLO" } as Order;
const result = { changed: true, paidOrder: order, ownerNotice: { order, message: "Revisar", transactionId: "pago" } };

it("notifica antes de invalidar y un fallo de caché no cancela avisos", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const calls: string[] = [];
  await runPaymentEffects(result, {
    paid: async () => { calls.push("paid"); },
    alert: async () => { calls.push("owner"); },
    revalidate: () => { calls.push("cache"); throw new Error("caché"); },
  });
  expect(calls).toEqual(["paid", "owner", "cache"]);
});

it("aísla también fallos de cada aviso y no ejecuta efectos de un evento repetido", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const effects = {
    paid: vi.fn(async () => { throw new Error("correo"); }),
    alert: vi.fn(async () => { throw new Error("canal"); }),
    revalidate: vi.fn(),
  };
  await expect(runPaymentEffects(result, effects)).resolves.toBeUndefined();
  expect(effects.alert).toHaveBeenCalledTimes(1);
  expect(effects.revalidate).toHaveBeenCalledTimes(1);
  vi.clearAllMocks();
  await runPaymentEffects({ changed: false, paidOrder: null, ownerNotice: null }, effects);
  expect(effects.paid).not.toHaveBeenCalled();
  expect(effects.alert).not.toHaveBeenCalled();
  expect(effects.revalidate).not.toHaveBeenCalled();
});
