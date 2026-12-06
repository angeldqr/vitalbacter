"use client";

import Image from "next/image";
import Link from "next/link";
import { reconcile, type CatalogItem } from "@/components/cart/cart-rows";
import { removeFromCart, setQuantity, useCartLines, useHydrated } from "@/components/cart/cart-store";
import { formatCop, productImageSrc } from "@/data/format";
import { MAX_POR_PRODUCTO } from "@/data/limites";

const paso = "grid size-12 place-items-center rounded-md border-2 border-tinta text-2xl font-bold hover:bg-bruma disabled:cursor-not-allowed disabled:opacity-40";

export function CartView({ products }: { products: CatalogItem[] }) {
  const lines = useCartLines();
  const hydrated = useHydrated();
  const { rows, unavailable, total } = reconcile(lines, products);

  if (!hydrated) return <p className="mt-8" role="status">Cargando su carrito…</p>;

  if (lines.length === 0) {
    return (
      <div className="mt-8 max-w-[60ch] border-l-4 border-sol bg-bruma p-6">
        <p className="font-display text-2xl text-tinta">Su carrito está vacío</p>
        <p className="mt-2">Elija un producto y agréguelo para continuar con su pedido.</p>
        <Link href="/#productos" className="btn btn-sol mt-5">Ver productos</Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div>
        <ul className="border-b border-tinta/15">
          {rows.map(({ product, quantity }) => (
            <li key={product.id} className="grid grid-cols-[5rem_1fr] gap-4 border-t border-tinta/15 py-5">
              <div className="flex size-20 items-center justify-center overflow-hidden bg-[#080b0d]">
                <Image src={productImageSrc(product.imagePath)} alt="" width={256} height={662} className="h-full w-auto object-contain" />
              </div>
              <div>
                <p className="font-display text-xl leading-tight text-ambar">
                  <Link href={`/productos/${product.slug}`} className="hover:underline">{product.name}</Link>
                </p>
                <p className="mt-1">{formatCop(product.priceCop)} c/u</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2" role="group" aria-label={`Cantidad de ${product.name}`}>
                    <button type="button" className={paso} onClick={() => setQuantity(product.id, quantity - 1)} aria-label={`Quitar una unidad de ${product.name}`}>
                      <span aria-hidden="true">−</span>
                    </button>
                    <output className="min-w-8 text-center text-xl font-bold" aria-live="polite">{quantity}</output>
                    <button type="button" className={paso} disabled={quantity >= Math.min(product.stock, MAX_POR_PRODUCTO)} onClick={() => setQuantity(product.id, quantity + 1)} aria-label={`Agregar una unidad de ${product.name}`}>
                      <span aria-hidden="true">+</span>
                    </button>
                  </div>
                  <button type="button" className="enlace min-h-12 px-2 font-semibold" onClick={() => removeFromCart(product.id)}>
                    Quitar<span className="sr-only"> {product.name} del carrito</span>
                  </button>
                </div>
                <p className="mt-2 font-bold">{formatCop(product.priceCop * quantity)}</p>
              </div>
            </li>
          ))}
          {unavailable.map((u) => (
            <li key={u.productId} className="flex flex-wrap items-center justify-between gap-3 border-t border-tinta/15 py-5">
              <p>
                <strong>{u.name ?? "Un producto"}</strong> ya no está disponible. No se incluirá en el pedido.
              </p>
              <button type="button" className="btn btn-linea" onClick={() => removeFromCart(u.productId)}>
                Quitar del carrito
              </button>
            </li>
          ))}
        </ul>
      </div>

      <aside className="self-start border-2 border-ambar/60 bg-blanco p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl text-ambar">Resumen</h2>
        <p className="mt-4 flex items-baseline justify-between gap-4 text-xl">
          <span>Total productos</span>
          <strong className="font-display text-3xl text-tinta">{formatCop(total)}</strong>
        </p>
        <p className="mt-3 text-base text-tinta/85">
          El envío se paga contra entrega a InterRapidísimo, al recibir el paquete.
        </p>
        {rows.length > 0 ? (
          <Link href="/checkout" className="btn btn-sol mt-6 w-full">Continuar con el pedido</Link>
        ) : (
          <p className="mt-6 font-semibold">Quite los productos no disponibles o elija otros.</p>
        )}
        <Link href="/#productos" className="enlace mt-4 inline-block font-semibold">Seguir viendo productos</Link>
      </aside>
    </div>
  );
}
