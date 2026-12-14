import type { Metadata } from "next";
import { titulo } from "@/components/styles";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { connection } from "next/server";
import { getActiveProducts } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Datos del pedido", robots: { index: false } };

async function Checkout() {
  await connection();
  const products = await getActiveProducts();
  return <CheckoutForm products={products.map(({ id, slug, name, priceCop, stock, imagePath }) => ({ id, slug, name, priceCop, stock, imagePath }))} />;
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <h1 className={titulo}>Datos del pedido</h1>
      <p className="mt-4 max-w-[60ch] text-marino/85">
        Complete sus datos para la entrega. En el siguiente paso pagará de forma segura con Wompi. El envío se paga contra entrega al recibir el paquete.
      </p>
      <Suspense fallback={<p className="mt-8" role="status">Cargando su pedido…</p>}>
        <Checkout />
      </Suspense>
    </div>
  );
}
