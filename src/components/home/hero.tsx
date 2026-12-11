import Image from "next/image";
import { MessageCircle, Smartphone, Truck } from "lucide-react";
import { HeroTitular } from "@/components/home/hero-titular";
import { Button } from "@/components/ui/button";

const CONFIANZA = [
  { icono: Smartphone, titulo: "Pago seguro", detalle: "Nequi, Daviplata, PSE o tarjeta, con Wompi." },
  { icono: Truck, titulo: "Envío por InterRapidísimo", detalle: "A toda Colombia. El envío lo paga el cliente al recibir." },
  { icono: MessageCircle, titulo: "Atención directa", detalle: "Resolvemos sus dudas antes de comprar." },
];

/** Portada partida: texto sobre el fondo del sitio y, a la derecha, una franja blanca donde la foto (de fondo blanco) se funde. */
export function Hero() {
  return (
    <section aria-labelledby="titulo-portada" className="relative">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 left-[min(58%,calc(50%+5.76rem))] hidden bg-blanco md:block" />
      <div className="relative mx-auto grid max-w-6xl md:grid-cols-[1fr_42%]">
        <div className="px-5 pt-10 pb-12 md:pt-20 md:pr-12 md:pb-20">
          <HeroTitular />
          <p className="mt-6 max-w-[24ch] font-heading text-2xl leading-snug font-medium tracking-tight text-marino sm:text-[1.875rem]">
            Agua iónicamente fortalecida con plata coloidal.
          </p>
          <p className="mt-4 max-w-[44ch] text-acero">
            La acción antimicrobiana de la plata en un spray para el cuidado diario de su piel, cabello, uñas y garganta.
            Hecha en Barranquilla.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="xl">
              <a href="#productos">Ver productos</a>
            </Button>
            <Button asChild size="xl" variant="outline" className="bg-blanco/70">
              <a href="#resenas">Leer opiniones</a>
            </Button>
          </div>

          <blockquote className="mt-10 max-w-[38ch] border-l-2 border-lago/40 pl-4 text-marino">
            «Noté un buen resultado en pocos días de uso.»
            <footer className="mt-1 text-base text-acero">Orlando O., cliente</footer>
          </blockquote>

          <ul className="mt-10 grid gap-5 border-t border-border pt-8 sm:grid-cols-3 sm:gap-6">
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

        <div className="-order-1 flex items-end justify-center bg-blanco px-5 pt-6 md:order-none md:bg-transparent md:pt-16">
          <Image
            src="/images/hero-plata.webp"
            alt="Frasco ámbar de Vital Bacter junto a hojas verdes y una flor amarilla"
            width={580}
            height={850}
            priority
            sizes="(min-width: 768px) 30rem, 70vw"
            className="h-auto w-[62%] mix-blend-multiply md:w-full md:max-w-[28rem]"
          />
        </div>
      </div>
    </section>
  );
}
