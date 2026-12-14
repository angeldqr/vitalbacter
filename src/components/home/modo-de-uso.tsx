import { Info } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { PRECAUCIONES } from "@/data/contenido";

export function ModoDeUso() {
  return (
    <section id="modo-de-uso" aria-labelledby="titulo-uso" className="border-y border-border bg-blanco">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <SectionHeading id="titulo-uso">Modo de uso</SectionHeading>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <p className="max-w-[46ch] text-xl leading-relaxed text-marino">
            Vital Bacter H₂O es un producto de uso externo. Úselo siguiendo las indicaciones de la etiqueta del envase.
            Agite antes de usar, evite el contacto con los ojos y no lo ingiera. Si tiene dudas sobre su uso, escríbanos
            por WhatsApp antes de comprar.
          </p>

          <aside role="note" aria-labelledby="titulo-precauciones" className="self-start border-l-4 border-lago/40 pl-6 text-base">
            <h3 id="titulo-precauciones" className="flex items-center gap-2 text-2xl text-marino">
              <Info aria-hidden="true" className="size-6 shrink-0 text-lago" />
              Para usarlo bien
            </h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-marino marker:text-acero">
              {PRECAUCIONES.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
