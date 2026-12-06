"use client";

import { useEffect } from "react";
import { settlePaidOrder } from "@/components/cart/cart-store";

/** Quita del carrito lo que se pagó en este pedido. Solo funciona con la referencia que este navegador envió. */
export function ClearCartOnPaid({ reference }: { reference: string }) {
  useEffect(() => {
    settlePaidOrder(reference);
  }, [reference]);
  return null;
}
