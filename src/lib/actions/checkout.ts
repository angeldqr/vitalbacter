"use server";

import type { CheckoutInput, CheckoutResult } from "@/lib/contracts";
import { headers } from "next/headers";
import { checkoutSchema } from "@/lib/domain/checkout-schema";
import { DomainError } from "@/lib/domain/errors";
import { allowCheckout, requestIp } from "@/lib/rate-limit";
import { insertPendingOrder } from "@/lib/db/checkout";

/** Valida, recalcula el total en servidor, guarda el pedido como pending y devuelve la URL firmada de Wompi. */
export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  if (!allowCheckout(requestIp(await headers()))) {
    return { ok: false, error: "Demasiados intentos. Espera unos minutos antes de volver a intentar." };
  }
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof CheckoutInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof CheckoutInput;
      fieldErrors[field] ??= issue.message;
    }
    return { ok: false, error: "Revisa los datos del pedido.", fieldErrors };
  }
  try {
    const result = await insertPendingOrder(parsed.data);
    return { ok: true, ...result };
  } catch (error) {
    if (error instanceof DomainError) return { ok: false, error: error.message };
    console.error("checkout: no se pudo guardar el pedido");
    return { ok: false, error: "No pudimos iniciar el pago. Intenta de nuevo más tarde." };
  }
}
