import { Suspense } from "react";
import { getContacto } from "@/data/contacto";
import { FAQ } from "@/data/contenido";

async function OtraPregunta() {
  const wa = (await getContacto()).whatsapp("Hola, tengo una pregunta sobre Vital Bacter H2O.");
  if (!wa) return null;
  return (
    <p className="mt-8">
      ¿Otra pregunta?{" "}
      <a href={wa} target="_blank" rel="noopener noreferrer" className="enlace font-semibold">
        Escríbanos por WhatsApp
        <span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
    </p>
  );
}

export function Preguntas() {
  return (
    <section id="preguntas" aria-labelledby="titulo-preguntas" className="mx-auto max-w-3xl px-5 py-16 md:py-24">
      <h2 id="titulo-preguntas" className="titular text-4xl sm:text-5xl">Preguntas frecuentes</h2>
      <div className="mt-8 border-b border-tinta/15">
        {FAQ.map((f) => (
          <details key={f.pregunta} className="group border-t border-tinta/15">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-xl leading-snug text-ambar [&::-webkit-details-marker]:hidden">
              {f.pregunta}
              <svg viewBox="0 0 20 20" className="size-5 shrink-0 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="m4 7 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <p className="max-w-[62ch] pb-5 pr-9">{f.respuesta}</p>
          </details>
        ))}
      </div>
      <Suspense fallback={null}>
        <OtraPregunta />
      </Suspense>
    </section>
  );
}
