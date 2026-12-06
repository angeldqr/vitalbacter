import type { Metadata } from "next";
import { Suspense } from "react";
import { Hero } from "@/components/home/hero";
import { ModoDeUso } from "@/components/home/modo-de-uso";
import { Preguntas } from "@/components/home/preguntas";
import { Productos, ProductosCargando } from "@/components/home/productos";
import { QueEs } from "@/components/home/que-es";
import { Resenas, ResenasCargando } from "@/components/home/resenas";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <QueEs />
      <ModoDeUso />

      <section id="productos" aria-labelledby="titulo-productos" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <h2 id="titulo-productos" className="titular text-4xl sm:text-5xl">Productos</h2>
        <p className="mt-4 max-w-[60ch] text-tinta/85">
          En la tienda solo paga el producto. El envío se paga contra entrega a InterRapidísimo.
        </p>
        <Suspense fallback={<ProductosCargando />}>
          <Productos />
        </Suspense>
      </section>

      <section id="resenas" aria-labelledby="titulo-resenas" className="border-y border-tinta/10 bg-blanco">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <h2 id="titulo-resenas" className="titular text-4xl sm:text-5xl">Lo que dicen nuestros clientes</h2>
          <Suspense fallback={<ResenasCargando />}>
            <Resenas />
          </Suspense>
        </div>
      </section>

      <Preguntas />
    </>
  );
}
