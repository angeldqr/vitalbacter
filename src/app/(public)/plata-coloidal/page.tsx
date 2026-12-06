import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { prosa, titulo } from "@/components/styles";
import { Separator } from "@/components/ui/separator";
import { FUENTES } from "@/data/contenido";

export const metadata: Metadata = {
  title: "Plata coloidal: por qué funciona",
  description:
    "Cómo actúa la plata contra bacterias y hongos, dónde se usa hoy en la medicina y cómo aprovecharla en el cuidado diario con Vital Bacter.",
  alternates: { canonical: "/plata-coloidal" },
};

export default function PlataColoidal() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <h1 className={titulo}>Plata coloidal: por qué funciona</h1>
      <p className="mt-5 max-w-[56ch] font-heading tracking-tight font-semibold text-2xl leading-snug text-marino">
        La plata es uno de los antimicrobianos más antiguos que se conocen, y la medicina moderna la sigue usando.
      </p>

      <Separator className="mt-10" />

      <div className={`${prosa} mt-2`}>
        <h2>Qué es</h2>
        <p>
          La plata coloidal es agua que contiene partículas microscópicas de plata en suspensión. Muchos productos del
          mercado combinan partículas con plata disuelta en forma de iones; por eso Vital Bacter se presenta como «agua
          iónicamente fortalecida».
        </p>

        <h2>Cómo actúa</h2>
        <p>
          En contacto con el agua, la plata libera iones que se adhieren a la pared de bacterias y hongos, alteran sus
          proteínas y frenan su actividad. Es la misma razón por la que antiguamente se guardaba el agua y la leche en
          recipientes de plata.
        </p>

        <h2>Dónde se usa hoy</h2>
        <ul>
          <li>En apósitos para quemaduras y heridas difíciles que se usan en hospitales.</li>
          <li>En recubrimientos de catéteres y otro material médico, para reducir la contaminación.</li>
          <li>En filtros y tabletas para potabilizar agua.</li>
        </ul>

        <h2>Lo que dicen los estudios</h2>
        <p>
          Revisiones recientes concluyen que los apósitos con plata ayudan a la cicatrización de heridas y quemaduras. En
          el cuidado de la piel, una revisión sistemática de 2021 consideró la plata una opción prometedora contra el acné
          por su acción antibacteriana, y pidió más ensayos clínicos para confirmarlo. Nuestros clientes cuentan lo
          mismo: <Link href="/#resenas">lea sus opiniones</Link>.
        </p>

        <h2>Cómo aprovecharla</h2>
        <ul>
          <li>Úsela por fuera: en la piel, el cabello, las uñas, en gárgaras y buches (escupiendo después) y para desinfectar frutas y verduras.</li>
          <li>Sea constante: la mayoría de clientes nota cambios con el uso diario.</li>
          <li>Si toma medicamentos, está en embarazo o lactancia, o es para un niño, consulte antes a su médico.</li>
        </ul>
        <p>
          Vea el <Link href="/#modo-de-uso">modo de uso según el fabricante</Link>.
        </p>
      </div>

      <Separator className="mt-12" />

      <section aria-labelledby="titulo-fuentes" className="mt-10">
        <h2 id="titulo-fuentes" className="font-heading tracking-tight font-semibold text-[1.65rem] leading-tight text-marino">
          Fuentes
        </h2>
        <ul className="mt-5 divide-y divide-border border-y border-border">
          {FUENTES.map((f) => (
            <li key={f.url} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
              <p className="font-semibold text-marino">{f.titulo}</p>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 text-base font-semibold text-lago underline underline-offset-[0.2em] hover:decoration-2">
                Abrir la fuente
                <ExternalLink aria-hidden="true" className="size-4" />
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
