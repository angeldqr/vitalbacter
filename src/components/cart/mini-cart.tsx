"use client";

import Link from "next/link";
import { ShoppingBag, X } from "lucide-react";
import { useRef, useState } from "react";
import { reconcile, type CatalogItem } from "@/components/cart/cart-rows";
import { useCartLines } from "@/components/cart/cart-store";
import { useBlendy } from "@/components/motion/use-blendy";
import { ProductThumb } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatCop } from "@/data/format";

const ID = "minicarrito";

function Icono({ total }: { total: number }) {
  return (
    <>
      <ShoppingBag aria-hidden="true" />
      {total > 0 && (
        <Badge aria-hidden="true" className="absolute -top-0.5 -right-0.5 h-6 min-w-6 px-1.5 text-sm font-bold">
          {total}
        </Badge>
      )}
    </>
  );
}

/** Botón del carrito que se transforma en un mini-carrito (Blendy sobre un Dialog de Radix). Sin catálogo, enlaza a /carrito. */
export function MiniCart({ products, total }: { products?: CatalogItem[]; total: number }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const blendy = useBlendy();
  const lines = useCartLines();
  const label = `Carrito: ${total} ${total === 1 ? "producto" : "productos"}`;

  if (!products) {
    return (
      <Button asChild variant="ghost" size="icon-xl" className="relative">
        <Link href="/carrito" aria-label={label}>
          <Icono total={total} />
        </Link>
      </Button>
    );
  }

  const { rows, unavailable, total: suma } = reconcile(lines, products);
  const cerrar = () => blendy.close(ID, () => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? blendy.open(ID, () => setOpen(true)) : cerrar())}>
      <div data-blendy-from={ID} className="rounded-full">
        <DialogTrigger asChild>
          <Button ref={trigger} variant="ghost" size="icon-xl" className="relative" aria-label={label}>
            <Icono total={total} />
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent
        data-blendy-to={ID}
        showCloseButton={false}
        style={{ animation: "none" }}
        // El botón está en el encabezado fijo: devolverle el foco sin preventScroll hace saltar la página.
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          trigger.current?.focus({ preventScroll: true });
        }}
        className="pointer-events-auto top-0 left-0 max-h-dvh w-full max-w-none translate-x-0 translate-y-0 gap-0 rounded-none rounded-b-3xl bg-blanco p-0 text-base ring-border sm:top-[4.5rem] sm:right-[max(1.25rem,calc((100vw_-_72rem)/2_+_1.25rem))] sm:left-auto sm:w-[24rem] sm:max-w-[24rem] sm:rounded-3xl"
      >
        <div className="flex max-h-[85dvh] min-w-0 flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-border py-2 pr-2 pl-5">
            <DialogTitle className="font-heading text-2xl leading-tight font-semibold tracking-tight text-marino">Su carrito</DialogTitle>
            <DialogClose asChild>
              <Button variant="ghost" size="icon-xl" aria-label="Cerrar el carrito">
                <X aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>
          <DialogDescription className="sr-only">Productos que lleva, total y opciones para continuar con la compra.</DialogDescription>

          {rows.length === 0 && unavailable.length === 0 ? (
            <div className="animate-asentar px-5 py-6">
              <p className="font-semibold">Su carrito está vacío.</p>
              <p className="mt-1 text-marino/80">Elija un producto y agréguelo para hacer su pedido.</p>
              <Button asChild size="xl" className="mt-5 w-full">
                <Link href="/#productos" onClick={cerrar}>
                  Ver productos
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <ul className="flex-1 animate-asentar divide-y divide-border overflow-y-auto px-5">
                {rows.map(({ product, quantity }) => (
                  <li key={product.id} className="flex items-center gap-3 py-3">
                    <ProductThumb imagePath={product.imagePath} className="size-14" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{product.name}</p>
                      <p className="text-marino/75">
                        {quantity} × {formatCop(product.priceCop)}
                      </p>
                    </div>
                    <p className="font-semibold">{formatCop(product.priceCop * quantity)}</p>
                  </li>
                ))}
              </ul>
              {unavailable.length > 0 && (
                <p className="mx-5 mb-3 rounded-xl bg-escarcha px-3 py-2 text-marino/85">
                  {unavailable.length === 1 ? "Un producto ya no está disponible" : `${unavailable.length} productos ya no están disponibles`}. Revíselo en el carrito.
                </p>
              )}
              <div className="border-t border-border px-5 pt-4 pb-5">
                <p className="flex items-baseline justify-between gap-4">
                  <span>Total productos</span>
                  <strong className="font-heading tracking-tight text-2xl font-semibold tabular-nums">{formatCop(suma)}</strong>
                </p>
                <p className="mt-1 text-sm text-marino/75">El envío se paga contra entrega al recibir el paquete.</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" size="xl" className="px-3">
                    <Link href="/carrito" onClick={cerrar}>
                      Ver carrito
                    </Link>
                  </Button>
                  {rows.length > 0 ? (
                    <Button asChild size="xl" className="px-3">
                      <Link href="/checkout" onClick={cerrar}>
                        Finalizar compra
                      </Link>
                    </Button>
                  ) : (
                    <Button size="xl" className="px-3" disabled>
                      Finalizar compra
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
