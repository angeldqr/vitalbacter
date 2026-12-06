import Image from "next/image";
import { MessageCircle, Smartphone, Truck } from "lucide-react";
import { HeroTitular } from "@/components/home/hero-titular";
import { Button } from "@/components/ui/button";

const CONFIANZA = [
  { icono: Smartphone, titulo: "Pago seguro", detalle: "Nequi, Daviplata, PSE o tarjeta, con Wompi." },
  { icono: Truck, titulo: "Envío por InterRapidísimo", detalle: "A toda Colombia. El flete se paga al recibir." },
  { icono: MessageCircle, titulo: "Atención directa", detalle: "Resolvemos sus dudas antes de comprar." },
];

export function Hero() {
  return (
    <section aria-labelledby="titulo-portada" className="relative overflow-hidden">
      {/* En móvil la imagen va entre la bajada y los botones. */}
      <div className="mx-auto grid max-w-6xl gap-8 px-5 pt-10 pb-16 md:grid-cols-[1.1fr_0.9fr] md:gap-x-12 md:gap-y-0 md:pt-16 md:pb-20 lg:gap-x-20">
        <div className="md:self-end">
          <HeroTitular />
          <p className="mt-6 max-w-[24ch] font-heading text-2xl leading-snug font-medium tracking-tight text-marino sm:text-[1.875rem]">
            Agua iónicamente fortalecida con plata coloidal.
          </p>
          <p className="mt-4 max-w-[44ch] text-acero">
            La acción antimicrobiana de la plata en un spray para el cuidado diario de su piel, cabello, uñas y garganta.
            Hecha en Barranquilla.
          </p>
        </div>

        <figure className="relative mx-auto w-full max-w-[17rem] md:col-start-2 md:row-span-2 md:row-start-1 md:max-w-[26rem] md:self-center">
          <div className="overflow-hidden rounded-[2.5rem] bg-blanco shadow-[0_40px_80px_-40px_rgb(14_42_68/0.45)] ring-1 ring-border">
            <Image
              src="/images/hero-plata.webp"
              alt="Frasco ámbar de Vital Bacter junto a hojas verdes y una flor amarilla"
              width={580}
              height={850}
              priority
              sizes="(min-width: 768px) 26rem, 17rem"
              className="h-auto w-full"
            />
          </div>
          <figcaption className="absolute -bottom-6 -left-4 max-w-[15rem] rounded-2xl bg-blanco/95 px-4 py-3 text-sm leading-snug text-marino shadow-lg ring-1 ring-border backdrop-blur-sm sm:-left-10 sm:max-w-[17rem]">
            «He notado un buen resultado en pocos días de uso.»
            <span className="mt-1 block text-acero">Orlando O., cliente</span>
          </figcaption>
        </figure>

        <div className="md:self-start">
          <div className="mt-6 flex flex-wrap gap-3 md:mt-9">
            <Button asChild size="xl">
              <a href="#productos">Ver productos</a>
            </Button>
            <Button asChild size="xl" variant="outline" className="bg-blanco/70">
              <a href="#resenas">Leer opiniones</a>
            </Button>
          </div>

          <ul className="mt-12 grid gap-5 sm:grid-cols-3 sm:gap-6">
            {CONFIANZA.map(({ icono: Icono, titulo, detalle }) => (
              <li key={titulo} className="flex gap-3 text-base leading-snug sm:flex-col sm:gap-2">
                <Icono aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-lago" />
                <span>
                  <strong className="block font-semibold text-marino">{titulo}</strong>
                  <span className="text-acero">{detalle}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
