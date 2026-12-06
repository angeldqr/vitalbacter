import Link from "next/link";
import { BookOpen, FlaskConical, Leaf } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { enlace } from "@/components/styles";

const NOTAS = [
  {
    icono: FlaskConical,
    titulo: "Antimicrobiana por naturaleza",
    texto:
      "Los iones de plata se adhieren a bacterias y hongos y frenan su actividad. Por eso la plata se usa desde hace siglos para conservar el agua y limpiar heridas.",
  },
  {
    icono: Leaf,
    titulo: "Confiada por la medicina",
    texto:
      "Hoy está en apósitos para quemaduras y heridas que se usan en hospitales, en recubrimientos de material médico y en filtros para potabilizar agua.",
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
            <BookOpen aria-hidden="true" className="size-5 shrink-0 text-lago" />
            Iónica y coloidal
          </h3>
          <p className="mt-3 text-acero">
            Vital Bacter combina partículas de plata con plata disuelta en forma de iones; por eso es «agua iónicamente
            fortalecida».
          </p>
          <Link href="/plata-coloidal" className={`${enlace} mt-4 inline-block`}>
            Por qué funciona la plata
          </Link>
        </div>
      </div>
    </section>
  );
}
