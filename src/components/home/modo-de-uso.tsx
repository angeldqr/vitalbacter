import { Apple, Hand, Pipette, ShowerHead, SprayCan, TriangleAlert } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
                    className="h-11 flex-none px-3 text-base text-tinta/70 data-active:text-agua-profundo group-data-horizontal/tabs:after:bottom-[-6px] after:bg-agua-profundo"
                  >
                    <Icono aria-hidden="true" className="size-5" />
                    {u.pestana}
                  </TabsTrigger>
                );
              })}
            </TabsList>
            {USOS.map((u) => (
              <TabsContent key={u.clave} value={u.clave} className="pt-6 text-base">
                <h3 className="font-heading text-2xl text-ambar">{u.titulo}</h3>
                <p className="mt-3 max-w-[46ch] text-xl leading-relaxed text-tinta">{u.texto}</p>
              </TabsContent>
            ))}
          </Tabs>

          <Alert role="note" className="self-start rounded-lg border-sol bg-sol/10 px-5 py-5 text-base text-tinta *:[svg]:size-6 *:[svg]:text-ambar">
            <TriangleAlert aria-hidden="true" />
            <AlertTitle className="font-heading text-2xl font-normal text-ambar">Antes de usarlo</AlertTitle>
            <AlertDescription className="mt-2 text-base text-tinta">
              <ul className="list-disc space-y-2 pl-5 marker:text-ambar">
                {PRECAUCIONES.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </section>
  );
}
