import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";

const BENEFICIOS = [
  { titulo: "Piel más limpia", texto: "Ayuda a controlar el acné, las impurezas y la irritación después de afeitarse." },
  { titulo: "Garganta y boca", texto: "En gárgaras y buches limpia y refresca la garganta. Se escupe después." },
  {
    titulo: "Higiene diaria",
    texto: "Actúa contra hongos y bacterias en piel, uñas y cuero cabelludo, y desinfecta frutas y verduras.",
  },
];

const foto = "h-full w-full rounded-2xl object-cover";

/** Para qué lo usan los clientes: lista a la izquierda y un mosaico de fotos a la derecha. */
export function Beneficios() {
  return (
    <section aria-labelledby="titulo-beneficios" className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-12 md:gap-10 md:py-24">
      <div className="md:col-span-5">
        <SectionHeading id="titulo-beneficios" intro="La plata es antimicrobiana por naturaleza. Así aprovechan esa acción quienes usan Vital Bacter.">
          Para qué sirve
        </SectionHeading>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {BENEFICIOS.map((b) => (
            <li key={b.titulo} className="py-5">
              <h3 className="text-xl text-marino">{b.titulo}</h3>
              <p className="mt-1 text-acero">{b.texto}</p>
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden="true" className="grid grid-cols-5 grid-rows-[auto_auto] gap-3 md:col-span-7 md:self-center">
        <Image src="/images/usos/garganta.webp" alt="" width={589} height={367} sizes="(min-width: 768px) 38rem, 95vw" className={`${foto} col-span-5 aspect-[16/9]`} />
        <Image src="/images/usos/piel.webp" alt="" width={288} height={300} sizes="(min-width: 768px) 15rem, 40vw" className={`${foto} col-span-2 aspect-square`} />
        <Image src="/images/usos/higiene.webp" alt="" width={452} height={286} sizes="(min-width: 768px) 23rem, 55vw" className={`${foto} col-span-3 aspect-[3/2] self-end`} />
      </div>
    </section>
  );
}
