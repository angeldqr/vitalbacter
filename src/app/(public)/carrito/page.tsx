import type { Metadata } from "next";
import { titulo } from "@/components/styles";
import { Suspense } from "react";
import { CartView } from "@/components/cart/cart-view";
import { connection } from "next/server";
import { getActiveProducts } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

async function Carrito() {
  await connection();
  const products = await getActiveProducts();
  return <CartView products={products.map(({ id, slug, name, priceCop, stock, imagePath }) => ({ id, slug, name, priceCop, stock, imagePath }))} />;
}

export default function CarritoPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <h1 className={titulo}>Su carrito</h1>
      <Suspense fallback={<p className="mt-8" role="status">Cargando su carrito…</p>}>
        <Carrito />
      </Suspense>
    </div>
  );
}
