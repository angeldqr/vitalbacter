import type { Metadata } from "next";
import { Suspense } from "react";
import { ComoComprar } from "@/components/home/como-comprar";
import { Hero } from "@/components/home/hero";
import { ModoDeUso } from "@/components/home/modo-de-uso";
import { Preguntas } from "@/components/home/preguntas";
import { Productos, ProductosCargando } from "@/components/home/productos";
import { QueEs } from "@/components/home/que-es";
import { Resenas, ResenasCargando } from "@/components/home/resenas";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <QueEs />
      <ModoDeUso />

      <section id="productos" aria-labelledby="titulo-productos" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <SectionHeading id="titulo-productos" intro="En la tienda solo paga el producto. El envío se paga contra entrega a InterRapidísimo.">
          Productos
        </SectionHeading>
        <Suspense fallback={<ProductosCargando />}>
          <Productos />
        </Suspense>
      </section>

      <ComoComprar />

      <section id="resenas" aria-labelledby="titulo-resenas" className="border-b border-border bg-blanco">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <SectionHeading id="titulo-resenas">Compras y envíos</SectionHeading>
          <Suspense fallback={<ResenasCargando />}>
            <Resenas />
          </Suspense>
        </div>
      </section>

      <Preguntas />
    </>
  );
}
