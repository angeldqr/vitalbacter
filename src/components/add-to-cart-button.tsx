"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart, useCartLines } from "@/components/cart/cart-store";
import { MAX_POR_PRODUCTO } from "@/data/limites";

export function AddToCartButton({ productId, stock, name }: { productId: number; stock: number; name: string }) {
  const enCarrito = useCartLines().find((l) => l.productId === productId)?.quantity ?? 0;
  const [aviso, setAviso] = useState("");

  if (stock <= 0) {
    return (
      <button type="button" className="btn btn-linea w-full" disabled>
        Agotado
      </button>
    );
  }

  const completo = enCarrito >= Math.min(stock, MAX_POR_PRODUCTO);

  return (
    <div>
      <button
        type="button"
        className="btn btn-sol w-full"
        aria-disabled={completo}
        onClick={() => {
          if (completo) return;
          addToCart(productId, stock);
          setAviso(`${name} agregado al carrito.`);
        }}
      >
        Agregar al carrito
      </button>
      <p className="mt-2 min-h-6 text-base" role="status">
        {completo ? "Ya tiene en el carrito todas las unidades disponibles. " : aviso ? `${aviso} ` : ""}
        {enCarrito > 0 && (
          <Link href="/carrito" className="enlace font-semibold">
            Ver carrito ({enCarrito})
          </Link>
        )}
      </p>
    </div>
  );
}
