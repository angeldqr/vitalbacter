import Link from "next/link";
import { FlaskConical, History, Microscope } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { enlace } from "@/components/styles";

const NOTAS = [
  {
    icono: Microscope,
    titulo: "Partículas diminutas, en agua",
    texto:
      "Son tan pequeñas que no se ven a simple vista ni se depositan en el fondo. Su concentración se mide en ppm (partes por millón) y puede variar de un producto a otro.",
  },
  {
    icono: History,
    titulo: "Con historia en la medicina",
    texto:
      "Antes de los antibióticos, la plata se usaba en el cuidado de heridas. Hoy sigue presente en productos médicos específicos, como apósitos para quemaduras y recubrimientos de dispositivos. Son productos distintos de este spray.",
  },
];

export function QueEs() {
  return (
    <section id="que-es" aria-labelledby="titulo-que-es" className="mx-auto max-w-6xl px-5 pt-8 pb-20 md:pt-12 md:pb-24">
      <div className="grid gap-6 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5">
          <SectionHeading id="titulo-que-es">¿Qué es la plata coloidal?</SectionHeading>
        </div>
        <p className="font-heading text-2xl leading-snug font-medium tracking-tight text-marino sm:text-[2rem] md:col-span-7 md:pt-2">
          La plata coloidal es agua que contiene partículas microscópicas de plata en suspensión.
        </p>
      </div>

      <div className="mt-14 grid gap-10 border-t border-border pt-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
        {NOTAS.map(({ icono: Icono, titulo, texto }) => (
          <div key={titulo} className="md:px-8 md:first:pl-0">
            <h3 className="flex items-center gap-2 text-xl text-marino">
              <Icono aria-hidden="true" className="size-5 shrink-0 text-lago" />
              {titulo}
            </h3>
            <p className="mt-3 text-acero">{texto}</p>
          </div>
        ))}
        <div className="md:pl-8">
          <h3 className="flex items-center gap-2 text-xl text-marino">
            <FlaskConical aria-hidden="true" className="size-5 shrink-0 text-lago" />
            Qué dice la ciencia
          </h3>
          <p className="mt-3 text-acero">
            En laboratorio, las partículas de plata han mostrado actividad frente a bacterias. En personas, la evidencia de
            beneficios es limitada. Por eso Vital Bacter H₂O es de uso externo, no se ingiere y no sustituye la atención
            médica.
          </p>
          <Link href="/plata-coloidal" className={`${enlace} mt-4 inline-block`}>
            Fuentes y estudios
          </Link>
        </div>
      </div>
    </section>
  );
}
