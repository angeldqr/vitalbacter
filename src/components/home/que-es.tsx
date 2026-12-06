import Link from "next/link";
import { BookOpen, FlaskConical, Leaf } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { enlace } from "@/components/styles";

const NOTAS = [
  {
    icono: FlaskConical,
    titulo: "Iónica y coloidal",
    texto:
      "Muchos productos del mercado combinan partículas con plata disuelta en forma de iones; por eso Vital Bacter se presenta como «agua iónicamente fortalecida».",
  },
  {
    icono: Leaf,
    titulo: "Usos tradicionales",
    texto:
      "La plata se conoce desde hace siglos por su acción contra microorganismos en superficies, y hoy se usa en algunos apósitos y productos médicos regulados.",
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
            Qué dice la evidencia
          </h3>
          <p className="mt-3 text-acero">
            Esos usos médicos están aprobados para productos específicos; no significa que cualquier preparación de plata
            sirva para tratar enfermedades.
          </p>
          <Link href="/plata-coloidal" className={`${enlace} mt-4 inline-block`}>
            Leer más y ver las fuentes
          </Link>
        </div>
      </div>
    </section>
  );
}
