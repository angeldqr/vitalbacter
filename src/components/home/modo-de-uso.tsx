import { Apple, Hand, Pipette, ShowerHead, SprayCan, TriangleAlert } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PRECAUCIONES, USOS } from "@/data/contenido";

const ICONOS = { garganta: SprayCan, piel: Hand, cabello: ShowerHead, unas: Pipette, frutas: Apple } as const;

export function ModoDeUso() {
  return (
    <section id="modo-de-uso" aria-labelledby="titulo-uso" className="border-y border-border bg-blanco">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <SectionHeading id="titulo-uso" intro="Según el fabricante. Es un producto de uso externo.">
          Modo de uso
        </SectionHeading>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <Tabs defaultValue={USOS[0].clave}>
            <TabsList variant="line" className="h-auto! w-full flex-wrap justify-start gap-1 border-b border-border pb-1">
              {USOS.map((u) => {
                const Icono = ICONOS[u.clave];
                return (
                  <TabsTrigger
                    key={u.clave}
                    value={u.clave}
                    className="h-11 flex-none px-3 text-base text-marino/70 data-active:text-lago group-data-horizontal/tabs:after:bottom-[-6px] after:bg-lago"
                  >
                    <Icono aria-hidden="true" className="size-5" />
                    {u.pestana}
                  </TabsTrigger>
                );
              })}
            </TabsList>
            {USOS.map((u) => (
              <TabsContent key={u.clave} value={u.clave} className="pt-6 text-base">
                <h3 className="text-2xl text-marino">{u.titulo}</h3>
                <p className="mt-3 max-w-[46ch] text-xl leading-relaxed text-marino">{u.texto}</p>
              </TabsContent>
            ))}
          </Tabs>

          <aside role="note" aria-labelledby="titulo-precauciones" className="self-start border-l-4 border-alerta/70 pl-6 text-base">
            <h3 id="titulo-precauciones" className="flex items-center gap-2 text-2xl text-marino">
              <TriangleAlert aria-hidden="true" className="size-6 shrink-0 text-alerta" />
              Antes de usarlo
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
