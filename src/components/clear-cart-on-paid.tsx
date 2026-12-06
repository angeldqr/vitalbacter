"use client";

import { useEffect } from "react";
import { clearCart } from "@/components/cart/cart-store";

/** Vacía el carrito una vez que el pago quedó aprobado. */
export function ClearCartOnPaid() {
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}
