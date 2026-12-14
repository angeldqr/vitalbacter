"use client";

import Link from "next/link";
import { Eye, X } from "lucide-react";
import { useState } from "react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { useBlendy } from "@/components/motion/use-blendy";
import { ProductImage } from "@/components/product-image";
import { enlace } from "@/components/styles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatCop } from "@/data/format";
import type { Product } from "@/lib/contracts";

const agotadoBadge = "h-7 rounded-full border-marino/30 bg-blanco px-3 text-sm font-semibold text-marino";

/** Ficha de producto. "Vista rápida" transforma la ficha en un diálogo con Blendy. */
export function ProductCard({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const blendy = useBlendy();
  const id = `producto-${product.id}`;
  const agotado = product.stock <= 0;
  const cerrar = () => blendy.close(id, () => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? blendy.open(id, () => setOpen(true)) : cerrar())}>
      <div data-blendy-from={id} className="h-full rounded-3xl">
        <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-blanco ring-1 ring-border">
            <div className="relative">
              <ProductImage imagePath={product.imagePath} name={product.name} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" />
              {agotado && (
                <Badge variant="outline" className={`absolute top-3 left-3 ${agotadoBadge}`}>
                  Agotado
                </Badge>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-2xl text-marino">
                <Link href={`/productos/${product.slug}`} className="hover:underline">
                  {product.name}
                </Link>
              </h3>
              {product.shortDescription && <p className="mt-2 text-base text-acero">{product.shortDescription}</p>}
              <p className="mt-4 font-heading text-3xl font-semibold tracking-tight text-marino tabular-nums">{formatCop(product.priceCop)}</p>
              <div className="mt-auto grid gap-2 pt-5">
                <AddToCartButton productId={product.id} stock={product.stock} name={product.name} />
                <DialogTrigger asChild>
                  <Button variant="ghost" size="xl" className="w-full">
                    <Eye aria-hidden="true" />
                    Vista rápida<span className="sr-only"> de {product.name}</span>
                  </Button>
                </DialogTrigger>
              </div>
            </div>
        </article>
      </div>

      <DialogContent
        data-blendy-to={id}
        showCloseButton={false}
        style={{ animation: "none" }}
        className="pointer-events-auto max-w-[calc(100%-1.5rem)] gap-0 overflow-hidden rounded-3xl bg-blanco p-0 text-base ring-1 ring-border sm:max-w-3xl"
      >
        <div className="grid max-h-[90dvh] min-w-0 overflow-y-auto sm:grid-cols-2">
          <ProductImage imagePath={product.imagePath} name={product.name} sizes="(min-width: 640px) 384px, 95vw" className="sm:aspect-auto sm:h-full" />
          <div className="relative flex animate-asentar flex-col p-6">
            <DialogClose asChild>
              <Button variant="ghost" size="icon-xl" className="absolute top-2 right-2" aria-label="Cerrar la vista rápida">
                <X aria-hidden="true" />
              </Button>
            </DialogClose>
            <DialogTitle className="pr-12 font-heading text-3xl leading-tight font-semibold tracking-tight text-marino">{product.name}</DialogTitle>
            <p className="mt-3 flex flex-wrap items-center gap-3 font-heading text-3xl font-semibold tracking-tight text-marino tabular-nums">
              {formatCop(product.priceCop)}
              {agotado && (
                <Badge variant="outline" className={agotadoBadge}>
                  Agotado
                </Badge>
              )}
            </p>
            <DialogDescription className="mt-3 text-base text-marino/85">
              {product.shortDescription || "Producto de uso externo. No ingerir."}
            </DialogDescription>
            <p className="mt-2 text-sm text-marino/75">El envío se paga contra entrega al recibir el paquete.</p>
            <div className="mt-6">
              <AddToCartButton productId={product.id} stock={product.stock} name={product.name} withQuantity onAdded={cerrar} />
            </div>
            <Link href={`/productos/${product.slug}`} className={`${enlace} mt-5 self-start`}>
              Ver la ficha completa
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
