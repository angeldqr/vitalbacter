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
import { FacebookIcon } from "@/components/facebook-icon";
import { SectionHeading } from "@/components/section-heading";
import { enlace } from "@/components/styles";
import { FACEBOOK_URL } from "@/data/site";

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
        <SectionHeading
          id="titulo-resenas"
          intro={
            <>
              Comentarios reales de clientes en nuestra página de Facebook. Mostramos solo el nombre y la inicial del apellido.
              {FACEBOOK_URL && (
                <>
                  {" "}
                  <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={`${enlace} inline-flex items-center gap-1.5`}>
                    <FacebookIcon className="size-4 text-[#1877f2]" />
                    Vea más en nuestra página
                    <span className="sr-only"> de Facebook (se abre en una pestaña nueva)</span>
                  </a>
                </>
              )}
            </>
          }
        >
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
