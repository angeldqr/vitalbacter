"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash, TriangleAlert } from "lucide-react";
import { reconcile, type CatalogItem } from "@/components/cart/cart-rows";
import { removeFromCart, setQuantity, useCartLines, useHydrated } from "@/components/cart/cart-store";
import { ProductThumb } from "@/components/product-image";
import { enlace } from "@/components/styles";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCop } from "@/data/format";
import { MAX_POR_PRODUCTO } from "@/data/limites";

export function CartView({ products }: { products: CatalogItem[] }) {
  const lines = useCartLines();
  const hydrated = useHydrated();
  const { rows, unavailable, total } = reconcile(lines, products);

  if (!hydrated) return <p className="mt-8" role="status">Cargando su carrito…</p>;

  if (lines.length === 0) {
    return (
      <Card className="mt-8 max-w-xl rounded-3xl bg-blanco py-8 text-base ring-border">
        <CardContent className="px-6">
          <ShoppingBag aria-hidden="true" className="size-8 text-lago" />
          <p className="mt-3 font-heading tracking-tight font-semibold text-2xl text-marino">Su carrito está vacío</p>
          <p className="mt-2">Elija un producto y agréguelo para continuar con su pedido.</p>
          <Button asChild size="xl" className="mt-5">
            <Link href="/#productos">Ver productos</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-10">
      <div className="space-y-6">
        {unavailable.length > 0 && (
          <Alert className="rounded-2xl border-lago/25 bg-accent px-4 py-4 text-base text-marino *:[svg]:size-5 *:[svg]:text-marino">
            <TriangleAlert aria-hidden="true" />
            <AlertTitle className="font-semibold">
              {unavailable.length === 1 ? "Un producto ya no está disponible" : "Algunos productos ya no están disponibles"}
            </AlertTitle>
            <AlertDescription className="text-base text-marino">
              <p>No se incluirán en el pedido.</p>
              <ul className="mt-2 space-y-2">
                {unavailable.map((u) => (
                  <li key={u.productId} className="flex flex-wrap items-center justify-between gap-3">
                    <strong>{u.name ?? "Un producto"}</strong>
                    <Button variant="outline" size="xl" onClick={() => removeFromCart(u.productId)}>
                      Quitar del carrito
                    </Button>
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {rows.length > 0 && (
          <Card className="gap-0 rounded-2xl bg-blanco py-0 text-base ring-border">
            <ul>
              {rows.map(({ product, quantity }, i) => (
                <li key={product.id}>
                  {i > 0 && <Separator />}
                  <div className="grid grid-cols-[4.5rem_1fr] gap-4 p-4 sm:grid-cols-[5rem_1fr_auto] sm:items-center sm:p-5">
                    <ProductThumb imagePath={product.imagePath} className="size-[4.5rem] sm:size-20" />
                    <div>
                      <p className="font-heading tracking-tight font-semibold text-xl leading-tight text-marino">
                        <Link href={`/productos/${product.slug}`} className="hover:underline">
                          {product.name}
                        </Link>
                      </p>
                      <p className="mt-1 text-marino/80">{formatCop(product.priceCop)} c/u</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2" role="group" aria-label={`Cantidad de ${product.name}`}>
                          <Button variant="outline" size="icon-xl" onClick={() => setQuantity(product.id, quantity - 1)} aria-label={`Quitar una unidad de ${product.name}`}>
                            <Minus aria-hidden="true" />
                          </Button>
                          <output className="min-w-8 text-center text-xl font-bold" aria-live="polite">
                            {quantity}
                          </output>
                          <Button
                            variant="outline"
                            size="icon-xl"
                            disabled={quantity >= Math.min(product.stock, MAX_POR_PRODUCTO)}
                            onClick={() => setQuantity(product.id, quantity + 1)}
                            aria-label={`Agregar una unidad de ${product.name}`}
                          >
                            <Plus aria-hidden="true" />
                          </Button>
                        </div>
                        <Button variant="ghost" size="xl" className="px-3 text-lago" onClick={() => removeFromCart(product.id)}>
                          <Trash aria-hidden="true" />
                          Quitar<span className="sr-only"> {product.name} del carrito</span>
                        </Button>
                      </div>
                    </div>
                    <p className="col-start-2 font-bold sm:col-start-3 sm:text-right sm:text-lg">{formatCop(product.priceCop * quantity)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <Card className="self-start rounded-3xl bg-blanco text-base ring-1 ring-border lg:sticky lg:top-24">
        <CardContent className="px-6">
          <h2 className="font-heading tracking-tight font-semibold text-2xl text-marino">Resumen</h2>
          <p className="mt-4 flex items-baseline justify-between gap-4 text-xl">
            <span>Total productos</span>
            <strong className="font-heading tracking-tight text-3xl font-semibold text-marino">{formatCop(total)}</strong>
          </p>
          <Separator className="my-4" />
          <p className="text-marino/85">El envío se paga contra entrega a InterRapidísimo, al recibir el paquete.</p>
          {rows.length > 0 ? (
            <Button asChild size="xl" className="mt-6 w-full">
              <Link href="/checkout">Continuar con el pedido</Link>
            </Button>
          ) : (
            <p className="mt-6 font-semibold">Quite los productos no disponibles o elija otros.</p>
          )}
          <Link href="/#productos" className={`${enlace} mt-4 inline-block`}>
            Seguir viendo productos
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
