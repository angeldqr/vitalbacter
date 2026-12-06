import { MousePointerClick, Truck, Wallet } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";

const PASOS = [
  { icono: MousePointerClick, titulo: "Elija", texto: "Agregue sus productos al carrito y escriba los datos de entrega." },
  { icono: Wallet, titulo: "Pague", texto: "En la pasarela segura de Wompi, con Nequi, Daviplata, PSE o tarjeta." },
  { icono: Truck, titulo: "Reciba", texto: "Enviamos por InterRapidísimo. El flete se paga al recibir el paquete." },
];

/** Pasos de compra y, debajo, lo que cuentan los clientes y los envíos ya hechos. */
export function ComoComprar({ children }: { children?: React.ReactNode }) {
  return (
    <section id="como-comprar" aria-labelledby="titulo-comprar" className="border-y border-border bg-blanco">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <SectionHeading id="titulo-comprar">Cómo comprar</SectionHeading>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-8">
          {PASOS.map(({ icono: Icono, titulo, texto }, i) => (
            <li
              key={titulo}
              className="relative flex gap-4 md:flex-col md:gap-5 md:[&:not(:last-child)]:after:absolute md:[&:not(:last-child)]:after:top-6 md:[&:not(:last-child)]:after:right-[-1rem] md:[&:not(:last-child)]:after:left-16 md:[&:not(:last-child)]:after:h-px md:[&:not(:last-child)]:after:bg-lago/30"
            >
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-lago bg-blanco font-heading tracking-tight text-xl font-semibold text-lago">
                {i + 1}
              </span>
              <div>
                <h3 className="flex items-center gap-2 text-2xl text-marino">
                  <span className="sr-only">Paso {i + 1}:</span>
                  {titulo}
                  <Icono aria-hidden="true" className="size-5 text-lago" />
                </h3>
                <p className="mt-2 max-w-[34ch] text-acero">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
        {children && (
          <div id="resenas" className="mt-16 border-t border-border pt-4">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
