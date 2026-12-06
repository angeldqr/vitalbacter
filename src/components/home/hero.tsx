import Image from "next/image";
import { MessageCircle, Smartphone, Truck } from "lucide-react";
import { HeroAgua } from "@/components/home/hero-agua";
import { HeroTitular } from "@/components/home/hero-titular";
import { Button } from "@/components/ui/button";

const CONFIANZA = [
  { icono: Smartphone, titulo: "Pago seguro", detalle: "Nequi, Daviplata, PSE o tarjeta, con Wompi." },
  { icono: Truck, titulo: "Envío por InterRapidísimo", detalle: "A toda Colombia. El flete se paga al recibir." },
  { icono: MessageCircle, titulo: "Atención directa", detalle: "Resolvemos sus dudas antes de comprar." },
];

export function Hero() {
  return (
    <section aria-labelledby="titulo-portada" className="relative isolate overflow-hidden">
      {/* En móvil el frasco va entre la bajada y los botones para que el agua se vea sin desplazarse. */}
      <div className="mx-auto grid max-w-6xl gap-8 px-5 pt-10 pb-16 md:grid-cols-[1.1fr_0.9fr] md:gap-x-12 md:gap-y-0 md:pt-16 md:pb-16 lg:gap-x-20">
        <div className="relative z-10 md:self-end">
          <HeroTitular />
          <p className="mt-6 max-w-[24ch] font-heading text-2xl leading-snug font-medium tracking-tight text-marino sm:text-[1.875rem]">
            Agua iónicamente fortalecida con plata coloidal.
          </p>
          <p className="mt-4 max-w-[46ch] text-acero">Hecha en Barranquilla, con envíos a toda Colombia.</p>
        </div>

        <figure className="relative mx-auto w-full max-w-[13.5rem] md:col-start-2 md:row-span-2 md:row-start-1 md:max-w-[24rem] md:self-center">
          <HeroAgua className="absolute top-1/2 left-1/2 -z-10 h-[190%] w-[320%] -translate-x-1/2 -translate-y-1/2" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2rem] bg-[#080b0d] shadow-[0_30px_60px_-30px_rgb(14_42_68/0.55)]">
            <Image
              src="/images/frasco.webp"
              alt="Frasco de vidrio ámbar con atomizador de Vital Bacter H2O"
              width={256}
              height={662}
              priority
              sizes="(min-width: 768px) 40vw, 55vw"
              className="absolute bottom-0 left-1/2 h-[94%] w-auto -translate-x-1/2 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_20%,#000_80%,transparent),linear-gradient(to_bottom,transparent,#000_12%)]"
            />
          </div>
        </figure>

        <div className="relative z-10 md:self-start">
          <div className="mt-2 flex flex-wrap gap-3 md:mt-9">
            <Button asChild size="xl">
              <a href="#productos">Ver productos</a>
            </Button>
            <Button asChild size="xl" variant="outline" className="bg-blanco/70">
              <a href="#modo-de-uso">Cómo se usa</a>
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
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent to-background" />
    </section>
  );
}
