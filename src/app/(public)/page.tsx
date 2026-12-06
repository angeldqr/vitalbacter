import type { Metadata } from "next";
import { Suspense } from "react";
import { Beneficios } from "@/components/home/beneficios";
import { ComoComprar } from "@/components/home/como-comprar";
import { Hero } from "@/components/home/hero";
import { ModoDeUso } from "@/components/home/modo-de-uso";
import { Preguntas } from "@/components/home/preguntas";
import { Productos, ProductosCargando } from "@/components/home/productos";
import { QueEs } from "@/components/home/que-es";
import { Envios, Resenas, ResenasCargando } from "@/components/home/resenas";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Beneficios />

      <section id="productos" aria-labelledby="titulo-productos" className="border-y border-border bg-blanco">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-12 md:py-24">
          <div className="md:sticky md:top-28 md:col-span-4 md:self-start">
            <SectionHeading id="titulo-productos" intro="En la tienda solo paga el producto. El envío se paga contra entrega a InterRapidísimo.">
              Productos
            </SectionHeading>
          </div>
          <div className="md:col-span-8">
            <Suspense fallback={<ProductosCargando />}>
              <Productos />
            </Suspense>
          </div>
        </div>
      </section>

      <section id="resenas" aria-labelledby="titulo-resenas" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <SectionHeading id="titulo-resenas" intro="Comentarios reales de clientes en nuestra página de Facebook. Mostramos solo el nombre y la inicial del apellido.">
          Lo que dicen nuestros clientes
        </SectionHeading>
        <Suspense fallback={<ResenasCargando />}>
          <Resenas />
        </Suspense>
      </section>

      <ModoDeUso />
      <QueEs />
      <ComoComprar>
        <Suspense fallback={null}>
          <Envios />
        </Suspense>
      </ComoComprar>
      <Preguntas />
    </>
  );
}
