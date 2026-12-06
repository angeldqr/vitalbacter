import { Suspense } from "react";
import { SectionHeading } from "@/components/section-heading";
import { enlace } from "@/components/styles";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getContacto } from "@/data/contacto";
import { FAQ } from "@/data/contenido";

async function OtraPregunta() {
  const wa = (await getContacto()).whatsapp("Hola, tengo una pregunta sobre Vital Bacter H2O.");
  if (!wa) return null;
  return (
    <p className="mt-8">
      ¿Otra pregunta?{" "}
      <a href={wa} target="_blank" rel="noopener noreferrer" className={enlace}>
        Escríbanos por WhatsApp
        <span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
    </p>
  );
}

export function Preguntas() {
  return (
    <section id="preguntas" aria-labelledby="titulo-preguntas" className="mx-auto max-w-3xl px-5 py-16 md:py-24">
      <SectionHeading id="titulo-preguntas">Preguntas frecuentes</SectionHeading>
      <Accordion type="single" collapsible className="mt-8 border-y border-tinta/15">
        {FAQ.map((f, i) => (
          <AccordionItem key={f.pregunta} value={`p${i}`} className="border-tinta/15">
            <AccordionTrigger className="min-h-14 items-center gap-4 rounded-md py-3 font-heading text-xl leading-snug font-normal text-ambar hover:no-underline **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-ambar">
              {f.pregunta}
            </AccordionTrigger>
            <AccordionContent className="max-w-[62ch] pr-9 pb-5 text-lg text-tinta">
              <p>{f.respuesta}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Suspense fallback={null}>
        <OtraPregunta />
      </Suspense>
    </section>
  );
}
