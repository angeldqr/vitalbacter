import type { Metadata } from "next";
import Link from "next/link";
import { FUENTES } from "@/data/contenido";

export const metadata: Metadata = {
  title: "Plata coloidal: qué es y qué dicen las fuentes",
  description:
    "Qué es la plata coloidal, para qué se usa según el fabricante y qué dicen NCCIH, Mayo Clinic, la FDA y el INVIMA.",
  alternates: { canonical: "/plata-coloidal" },
};

export default function PlataColoidal() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <h1 className="titular text-4xl sm:text-5xl">Plata coloidal: qué es y qué dicen las fuentes</h1>
      <p className="mt-5 max-w-[62ch] text-xl text-tinta/90">
        Esta página reúne lo que se sabe de la plata coloidal, con sus fuentes, para que usted decida con información.
      </p>

      <div className="legal mt-4">
        <h2>Qué es</h2>
        <p>
          La plata coloidal es agua que contiene partículas microscópicas de plata en suspensión. Muchos productos del
          mercado combinan partículas con plata disuelta en forma de iones; por eso Vital Bacter se presenta como «agua
          iónicamente fortalecida».
        </p>

        <h2>Lo que respalda la plata</h2>
        <p>
          La plata se conoce desde hace siglos por su acción contra microorganismos en superficies, y hoy se usa en
          algunos apósitos y productos médicos regulados. Esos usos están aprobados para productos específicos. No
          significa que cualquier preparación de plata sirva para tratar enfermedades.
        </p>

        <h2>Lo que dicen las instituciones de salud</h2>
        <ul>
          <li>
            <strong>NCCIH (Institutos Nacionales de Salud de EE. UU.):</strong> la evidencia que respalda las
            afirmaciones de salud sobre la plata coloidal es escasa. Puede causar argiria, una coloración gris azulada
            de la piel que suele ser permanente; puede dificultar la absorción de algunos medicamentos, como ciertos
            antibióticos y la levotiroxina; y hay indicios de que puede causar problemas renales, hepáticos o del
            sistema nervioso. Además, la plata no cumple ninguna función conocida en el cuerpo cuando se toma por la
            boca.
          </li>
          <li>
            <strong>Mayo Clinic:</strong> indica que tomar plata coloidal por vía oral no se considera seguro ni eficaz
            para las afirmaciones de salud que hacen muchos fabricantes, y que en casos poco frecuentes las dosis
            excesivas han causado daño renal y convulsiones.
          </li>
          <li>
            <strong>FDA (Estados Unidos):</strong> desde 1999 considera que ningún producto de venta libre con plata
            coloidal o sales de plata está reconocido como seguro y eficaz para tratar enfermedades.
          </li>
          <li>
            <strong>INVIMA (Colombia):</strong> ha emitido alertas sanitarias sobre productos de plata coloidal
            fraudulentos, entre ellos algunos promocionados para prevenir o tratar la COVID-19.
          </li>
        </ul>

        <h2>Cómo usar Vital Bacter con prudencia</h2>
        <ul>
          <li>Es un producto de uso externo. No lo ingiera.</li>
          <li>No reemplaza la consulta médica ni un tratamiento indicado por un profesional.</li>
          <li>Si toma medicamentos, está embarazada o en lactancia, o va a usarlo en niños, consulte antes a su médico.</li>
          <li>Suspenda el uso si aparece irritación.</li>
        </ul>
        <p>
          Vea el <Link href="/#modo-de-uso">modo de uso según el fabricante y las precauciones</Link>.
        </p>

        <h2>Fuentes</h2>
        <ul>
          {FUENTES.map((f) => (
            <li key={f.url}>
              <a href={f.url} target="_blank" rel="noopener noreferrer">
                {f.titulo}
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
