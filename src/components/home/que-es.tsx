import Link from "next/link";

export function QueEs() {
  return (
    <section id="que-es" aria-labelledby="titulo-que-es" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <h2 id="titulo-que-es" className="titular text-4xl sm:text-5xl">¿Qué es la plata coloidal?</h2>
          <div className="prosa mt-6">
            <p>
              La plata coloidal es agua que contiene partículas microscópicas de plata en suspensión. Muchos
              productos del mercado combinan partículas con plata disuelta en forma de iones; por eso Vital Bacter se
              presenta como «agua iónicamente fortalecida».
            </p>
            <p>
              <Link href="/plata-coloidal" className="enlace font-semibold">
                Leer más y ver las fuentes
              </Link>
            </p>
          </div>
        </div>
        <aside className="self-start border-l-4 border-sol bg-bruma p-6">
          <h3 className="font-display text-2xl text-tinta">Lo que conviene tener claro</h3>
          <p className="mt-3">
            La plata se conoce desde hace siglos por su acción contra microorganismos en superficies, y hoy se usa en
            algunos apósitos y productos médicos regulados. Esos usos médicos están aprobados para productos
            específicos; no significa que cualquier preparación de plata sirva para tratar enfermedades.
          </p>
        </aside>
      </div>
    </section>
  );
}
