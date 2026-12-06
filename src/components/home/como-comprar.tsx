import { MousePointerClick, Truck, Wallet } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";

const PASOS = [
  { icono: MousePointerClick, titulo: "Elija", texto: "Agregue sus productos al carrito y escriba los datos de entrega." },
  { icono: Wallet, titulo: "Pague", texto: "En la pasarela segura de Wompi, con Nequi, Daviplata, PSE o tarjeta." },
  { icono: Truck, titulo: "Reciba", texto: "Enviamos por InterRapidísimo. El flete se paga al recibir el paquete." },
];

export function ComoComprar() {
  return (
    <section id="como-comprar" aria-labelledby="titulo-comprar" className="border-y border-border bg-bruma/60">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <SectionHeading id="titulo-comprar">Cómo comprar</SectionHeading>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-8">
          {PASOS.map(({ icono: Icono, titulo, texto }, i) => (
            <li
              key={titulo}
              className="relative flex gap-4 md:flex-col md:gap-5 md:[&:not(:last-child)]:after:absolute md:[&:not(:last-child)]:after:top-6 md:[&:not(:last-child)]:after:right-[-1rem] md:[&:not(:last-child)]:after:left-16 md:[&:not(:last-child)]:after:h-px md:[&:not(:last-child)]:after:bg-agua-profundo/30"
            >
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-agua-profundo bg-blanco font-heading text-2xl text-agua-profundo">
                {i + 1}
              </span>
              <div>
                <h3 className="flex items-center gap-2 font-heading text-2xl text-ambar">
                  <span className="sr-only">Paso {i + 1}:</span>
                  {titulo}
                  <Icono aria-hidden="true" className="size-5 text-agua-profundo" />
                </h3>
                <p className="mt-2 max-w-[34ch] text-tinta/85">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
