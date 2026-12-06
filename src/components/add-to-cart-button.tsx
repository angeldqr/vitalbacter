"use client";

import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { addToCart, useCartLines } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { MAX_POR_PRODUCTO } from "@/data/limites";

// aria-disabled en vez de disabled: el botón conserva el foco cuando llega al tope.
const inactivo = "aria-disabled:cursor-not-allowed aria-disabled:opacity-50";

export function AddToCartButton({
  productId,
  stock,
  name,
  withQuantity = false,
  onAdded,
}: {
  productId: number;
  stock: number;
  name: string;
  withQuantity?: boolean;
  onAdded?: () => void;
}) {
  const router = useRouter();
  const enCarrito = useCartLines().find((l) => l.productId === productId)?.quantity ?? 0;
  const disponible = Math.max(0, Math.min(stock, MAX_POR_PRODUCTO) - enCarrito);
  const [cantidad, setCantidad] = useState(1);
  const qty = Math.max(1, Math.min(cantidad, disponible));

  if (stock <= 0) {
    return (
      <Button size="xl" variant="outline" className="w-full" disabled>
        Agotado
      </Button>
    );
  }

  function agregar() {
    if (disponible === 0 || !addToCart(productId, stock, qty)) return;
    setCantidad(1);
    onAdded?.();
    toast.success("Agregado al carrito", {
      description: `${qty} × ${name}`,
      action: { label: "Ver carrito", onClick: () => router.push("/carrito") },
    });
  }

  return (
    <div className="space-y-3">
      {withQuantity && disponible > 0 && (
        <div className="flex items-center gap-3" role="group" aria-label={`Cantidad de ${name}`}>
          <Button
            variant="outline"
            size="icon-xl"
            className={inactivo}
            aria-disabled={qty <= 1}
            aria-label="Quitar una unidad"
            onClick={() => qty > 1 && setCantidad(qty - 1)}
          >
            <Minus aria-hidden="true" />
          </Button>
          <output aria-live="polite" className="min-w-10 text-center text-xl font-bold">
            {qty}
          </output>
          <Button
            variant="outline"
            size="icon-xl"
            className={inactivo}
            aria-disabled={qty >= disponible}
            aria-label="Agregar una unidad"
            onClick={() => qty < disponible && setCantidad(qty + 1)}
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      )}
      <Button size="xl" className={`w-full ${inactivo}`} aria-disabled={disponible === 0} onClick={agregar}>
        <ShoppingBag aria-hidden="true" />
        Agregar al carrito
      </Button>
      {disponible === 0 && (
        <p className="text-base text-marino/80" role="status">
          Ya tiene en el carrito todas las unidades disponibles.
        </p>
      )}
    </div>
  );
}
