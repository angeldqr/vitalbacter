import { PRECAUCIONES, USOS } from "@/data/contenido";

export function ModoDeUso() {
  return (
    <section id="modo-de-uso" aria-labelledby="titulo-uso" className="border-y border-tinta/10 bg-blanco">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          <h2 id="titulo-uso" className="titular text-4xl sm:text-5xl">Modo de uso</h2>
          <p className="mt-4 text-tinta/85">Según el fabricante. Es un producto de uso externo.</p>
          <dl className="mt-8">
            {USOS.map((u) => (
              <div key={u.titulo} className="grid gap-1 border-t border-tinta/15 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="font-display text-xl text-ambar">{u.titulo}</dt>
                <dd className="max-w-[60ch]">{u.texto}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside aria-labelledby="titulo-precauciones" className="sobre-oscuro self-start border-l-8 border-sol bg-tinta p-6 text-plata sm:p-8">
          <h3 id="titulo-precauciones" className="font-display text-2xl text-sol">Antes de usarlo</h3>
          <ul className="mt-4 list-disc space-y-3 pl-5 marker:text-sol">
            {PRECAUCIONES.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
