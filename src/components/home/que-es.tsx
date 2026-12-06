import Link from "next/link";
import { BookOpen, Droplets, FlaskConical, Leaf } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { enlace } from "@/components/styles";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { cn } from "@/lib/utils";

// Bento de Aceternity con la marca: filete fino, sin sombras ni desplazamientos al pasar el cursor.
const pieza = "rounded-lg border-border bg-blanco p-6 shadow-none hover:shadow-none [&>div]:translate-x-0! [&>div]:transition-none";
const tituloPieza = "flex items-center gap-2 font-heading text-2xl font-normal leading-tight text-ambar";

export function QueEs() {
  return (
    <section id="que-es" aria-labelledby="titulo-que-es" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <SectionHeading id="titulo-que-es">¿Qué es la plata coloidal?</SectionHeading>
      <BentoGrid className="mt-10 max-w-none gap-4 md:auto-rows-auto">
        <BentoGridItem
          className={cn(pieza, "md:col-span-2 md:row-span-2 md:justify-end md:p-8")}
          icon={<Droplets aria-hidden="true" className="size-7 text-agua-profundo" />}
          title={<h3 className={cn(tituloPieza, "mt-3 text-tinta/70 text-xl")}>Qué es</h3>}
          description={
            <p className="mt-2 max-w-[28ch] font-heading text-3xl leading-snug text-tinta sm:text-4xl">
              La plata coloidal es agua que contiene partículas microscópicas de plata en suspensión.
            </p>
          }
        />
        <BentoGridItem
          className={cn(pieza, "bg-bruma")}
          title={
            <h3 className={tituloPieza}>
              <FlaskConical aria-hidden="true" className="size-6 shrink-0 text-agua-profundo" />
              Iónica y coloidal
            </h3>
          }
          description={
            <p className="mt-2 text-lg text-tinta">
              Muchos productos del mercado combinan partículas con plata disuelta en forma de iones; por eso Vital Bacter
              se presenta como «agua iónicamente fortalecida».
            </p>
          }
        />
        <BentoGridItem
          className={pieza}
          title={
            <h3 className={tituloPieza}>
              <Leaf aria-hidden="true" className="size-6 shrink-0 text-agua-profundo" />
              Usos tradicionales
            </h3>
          }
          description={
            <p className="mt-2 text-lg text-tinta">
              La plata se conoce desde hace siglos por su acción contra microorganismos en superficies, y hoy se usa en
              algunos apósitos y productos médicos regulados.
            </p>
          }
        />
        <BentoGridItem
          className={cn(pieza, "border-tinta bg-tinta md:col-span-3 md:p-8 [&_:focus-visible]:outline-sol")}
          title={
            <h3 className={cn(tituloPieza, "text-sol")}>
              <BookOpen aria-hidden="true" className="size-6 shrink-0" />
              Qué dice la evidencia
            </h3>
          }
          description={
            <div className="mt-2 grid gap-4 text-lg text-plata md:grid-cols-[1fr_auto] md:items-end md:gap-10">
              <p className="max-w-[62ch]">
                Esos usos médicos están aprobados para productos específicos; no significa que cualquier preparación de
                plata sirva para tratar enfermedades.
              </p>
              <Link href="/plata-coloidal" className={cn(enlace, "text-sol hover:text-plata")}>
                Leer más y ver las fuentes
              </Link>
            </div>
          }
        />
      </BentoGrid>
    </section>
  );
}
