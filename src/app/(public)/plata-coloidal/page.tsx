import type { Metadata } from "next";
import Link from "next/link";
import { prosa, titulo } from "@/components/styles";
import { Separator } from "@/components/ui/separator";
import { ENLACES as E, FUENTES } from "@/data/contenido";

export const metadata: Metadata = {
  title: "Plata coloidal: qué es y qué dice la ciencia",
  description:
    "Qué es la plata coloidal, su historia, qué muestran los estudios de laboratorio y en personas, y por qué Vital Bacter H₂O es de uso externo.",
  alternates: { canonical: "/plata-coloidal" },
};

function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}

export default function PlataColoidal() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <h1 className={titulo}>Plata coloidal: qué es y qué dice la ciencia</h1>

      <Separator className="mt-10" />

      <div className={`${prosa} mt-2`}>
        <h2>¿Qué es?</h2>
        <p>
          La plata coloidal es una suspensión de partículas diminutas de plata en un líquido, generalmente agua. Las
          partículas son tan pequeñas que no se ven a simple vista ni se depositan en el fondo. La concentración se expresa
          en ppm (partes por millón) y la composición varía de un producto a otro. El{" "}
          <A href={E.NCCIH}>Centro Nacional de Salud Complementaria e Integrativa de los NIH de EE. UU. (NCCIH)</A> la
          describe así y aclara que no es un nutriente esencial: el cuerpo no necesita plata para funcionar.
        </p>

        <h2>Un poco de historia</h2>
        <p>
          Antes de que existieran los antibióticos, la plata se usaba para tratar heridas e infecciones. Hoy sigue presente
          en entornos médicos específicos, como cremas para quemaduras, apósitos para heridas y recubrimientos de algunos
          dispositivos médicos, según explica el <A href={E.CHOP}>Children&apos;s Hospital of Philadelphia</A>. Son
          productos médicos evaluados por las autoridades, y no son lo mismo que la plata coloidal que se vende como
          producto de cuidado personal.
        </p>

        <h2>Lo que muestran los estudios de laboratorio</h2>
        <p>
          En experimentos de laboratorio, las nanopartículas de plata han mostrado actividad contra distintas bacterias.
          Las revisiones científicas atribuyen ese efecto a varios mecanismos, como daño a la membrana de la bacteria,
          estrés oxidativo y alteración de proteínas y ADN (<A href={E.FRONTIERS}>Frontiers in Microbiology, 2024</A>;{" "}
          <A href={E.IJMS}>International Journal of Molecular Sciences, 2021</A>). Es un dato interesante, pero ocurre en
          condiciones controladas de laboratorio. Lo que sucede en una caja de cultivo no equivale al resultado sobre la
          piel o en una persona.
        </p>

        <h2>Lo que muestran los estudios en personas</h2>
        <p>
          Aquí la evidencia es limitada. Las revisiones Cochrane sobre apósitos y productos tópicos con plata concluyeron
          que no había pruebas suficientes para recomendarlos en el tratamiento de heridas infectadas (
          <A href={E.COCHRANE_HERIDAS}>Cochrane, 2007</A>). En úlceras del pie diabético no encontraron estudios elegibles (
          <A href={E.COCHRANE_PIE}>Cochrane, 2010</A>). Un <A href={E.LEAPER}>documento de consenso de expertos</A> señala
          que esos apósitos buscan reducir la carga bacteriana de la herida, y que el debate depende de qué resultado se
          mida. Estas revisiones hablan de apósitos médicos, no de plata coloidal en spray. Respecto a esta última, el
          NCCIH indica que <A href={E.NCCIH}>la evidencia que respalda afirmaciones de salud es escasa</A>. La FDA de EE.
          UU. no ha reconocido la plata coloidal como segura y eficaz para tratar o prevenir ninguna enfermedad (
          <A href={E.CFR}>21 CFR 310.548</A>). Por eso este producto no se presenta como tratamiento de ninguna condición.
        </p>

        <h2>Seguridad: por qué es de uso externo</h2>
        <p>
          El riesgo mejor documentado es la argiria, una coloración gris azulada de la piel que suele ser permanente y
          aparece tras ingerir plata coloidal de forma prolongada. Está descrita en <A href={E.KWON}>reportes clínicos</A>,{" "}
          <A href={E.PARK}>casos adicionales</A> y en una <A href={E.JAMA}>carta de investigación en JAMA Dermatology</A>.
          El NCCIH también advierte que la ingesta puede interferir con la absorción de algunos medicamentos, como ciertos
          antibióticos y la tiroxina. Por eso Vital Bacter H₂O es de uso externo y no debe ingerirse. Su fórmula y su uso
          están pensados para el cuidado personal diario, y no como reemplazo de la atención médica.
        </p>

        <h2>Cómo usarla con criterio</h2>
        <p>
          Lea el <Link href="/#modo-de-uso">modo de uso</Link> antes de aplicar el producto. Suspéndalo si nota irritación.
          Consulte a su médico si está en embarazo o lactancia, si toma medicamentos o si lo va a usar en un niño. Si tiene
          una molestia que persiste o empeora, acuda a un profesional de la salud. Nuestro propósito es informarle con
          transparencia, para que decida con la información correcta.
        </p>
      </div>

      <Separator className="mt-12" />

      <section aria-labelledby="titulo-fuentes" className={`${prosa} mt-6`}>
        <h2 id="titulo-fuentes">Referencias</h2>
        <ol>
          {FUENTES.map((f) => (
            <li key={f.url + f.titulo}>
              {f.autor} <A href={f.url}>{f.titulo}</A>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
