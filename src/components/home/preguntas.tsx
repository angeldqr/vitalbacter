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
    <p className="mt-6 text-acero">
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
    <section id="preguntas" aria-labelledby="titulo-preguntas" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <div className="grid gap-8 md:grid-cols-12 md:gap-10">
        <div className="md:sticky md:top-28 md:col-span-4 md:self-start">
          <SectionHeading id="titulo-preguntas">Preguntas frecuentes</SectionHeading>
          <Suspense fallback={null}>
            <OtraPregunta />
          </Suspense>
        </div>
        <Accordion type="single" collapsible className="border-y border-border md:col-span-8">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.pregunta} value={`p${i}`} className="border-border">
              <AccordionTrigger className="min-h-16 items-center gap-4 rounded-md py-4 font-heading text-xl leading-snug font-medium tracking-tight text-marino hover:no-underline **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-lago">
                {f.pregunta}
              </AccordionTrigger>
              <AccordionContent className="max-w-[62ch] pr-9 pb-6 text-lg text-acero">
                <p>{f.respuesta}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
