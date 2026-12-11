import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DatosComerciante } from "@/components/datos-comerciante";
import { LegalPage } from "@/components/legal-page";
import { getContacto } from "@/data/contacto";
import { COMERCIANTE, FACEBOOK_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Cómo comunicarse con Vital Bacter: WhatsApp, redes y datos del comerciante.",
  alternates: { canonical: "/legal/contacto" },
};

async function Canales() {
  const { whatsapp, contactText } = await getContacto();
  const wa = whatsapp("Hola, quiero información sobre Vital Bacter H2O.");
  return (
    <>
      {contactText && <p>{contactText}</p>}
      <ul>
        {wa && (
          <li>
            WhatsApp:{" "}
            <a href={wa} target="_blank" rel="noopener noreferrer">
              escribir ahora<span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          </li>
        )}
        {FACEBOOK_URL && (
          <li>
            Facebook:{" "}
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
              nuestra página<span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          </li>
        )}
        <li>
          Correo electrónico: <a href={`mailto:${COMERCIANTE.correo}`}>{COMERCIANTE.correo}</a>
        </li>
        <li>
          Teléfono: <a href={`tel:${COMERCIANTE.telefonoEnlace}`}>{COMERCIANTE.telefono}</a>
        </li>
        <li>Horario de atención: {COMERCIANTE.horario}</li>
      </ul>
    </>
  );
}

export default function Contacto() {
  return (
    <LegalPage title="Contacto">
      <p>Atendemos directamente a cada cliente. Escríbanos por el medio que prefiera.</p>
      <Suspense fallback={<p role="status">Cargando los canales de contacto…</p>}>
        <Canales />
      </Suspense>
      <p>
        Para peticiones, quejas, reclamos o sugerencias, use la página de <Link href="/legal/pqrs">PQRS</Link>.
      </p>
      <h2>Datos del comerciante</h2>
      <DatosComerciante />
    </LegalPage>
  );
}
