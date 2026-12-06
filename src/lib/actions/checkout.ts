"use server";

import type { CheckoutInput, CheckoutResult } from "@/lib/contracts";

/** Valida, recalcula el total en servidor, guarda el pedido como pending y devuelve la URL firmada de Wompi. */
export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  void input;
  throw new Error("createOrder: pendiente de implementar");
}
