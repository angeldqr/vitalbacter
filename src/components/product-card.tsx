import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";
import type { Product } from "@/lib/contracts";
import { formatCop } from "@/data/format";

/** Etiqueta de botica: doble filete en ámbar alrededor de la ficha. */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="border-2 border-ambar/60 bg-blanco p-1.5">
      <div className="flex h-full flex-col border border-ambar/30">
        <ProductImage imagePath={product.imagePath} name={product.name} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" />
        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-display text-2xl leading-tight text-ambar">
            <Link href={`/productos/${product.slug}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>
          {product.shortDescription && <p className="mt-2 text-base text-tinta/85">{product.shortDescription}</p>}
          <p className="mt-4 font-display text-3xl text-tinta">{formatCop(product.priceCop)}</p>
          <div className="mt-auto space-y-3 pt-5">
            <AddToCartButton productId={product.id} stock={product.stock} name={product.name} />
            <Link href={`/productos/${product.slug}`} className="enlace inline-block text-base font-semibold">
              Ver detalle de {product.name}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
