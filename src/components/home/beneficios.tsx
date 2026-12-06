import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";

const BENEFICIOS = [
  {
    imagen: "/images/usos/piel.webp",
    ancho: 288,
    alto: 300,
    alt: "Persona revisando un grano en su mejilla",
    titulo: "Piel más limpia",
    texto: "Ayuda a controlar el acné, las impurezas y la irritación después de afeitarse.",
  },
  {
    imagen: "/images/usos/garganta.webp",
    ancho: 589,
    alto: 367,
    alt: "Persona con las manos en la garganta",
    titulo: "Garganta y boca",
    texto: "En gárgaras y buches limpia y refresca la garganta. Se escupe después.",
  },
  {
    imagen: "/images/usos/higiene.webp",
    ancho: 452,
    alto: 286,
    alt: "Persona con tapabocas y gafas de protección",
    titulo: "Higiene diaria",
    texto: "Actúa contra hongos y bacterias en piel, uñas y cuero cabelludo, y desinfecta frutas y verduras.",
  },
];

/** Para qué lo usan los clientes, según el fabricante. */
export function Beneficios() {
  return (
    <section aria-labelledby="titulo-beneficios" className="mx-auto max-w-6xl px-5 pt-8 pb-16 md:pt-12 md:pb-24">
      <SectionHeading id="titulo-beneficios" intro="La plata es antimicrobiana por naturaleza. Así aprovechan esa acción quienes usan Vital Bacter, según el fabricante.">
        Para qué sirve
      </SectionHeading>
      <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
        {BENEFICIOS.map((b) => (
          <li key={b.titulo}>
            <Image
              src={b.imagen}
              alt={b.alt}
              width={b.ancho}
              height={b.alto}
              sizes="(min-width: 768px) 22rem, 90vw"
              className="aspect-[4/3] w-full rounded-3xl object-cover"
            />
            <h3 className="mt-5 text-2xl text-marino">{b.titulo}</h3>
            <p className="mt-2 max-w-[36ch] text-acero">{b.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
