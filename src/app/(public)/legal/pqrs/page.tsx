import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LegalPage } from "@/components/legal-page";
import { getContacto } from "@/data/contacto";
import { COMERCIANTE } from "@/data/site";

export const metadata: Metadata = {
  title: "PQRS: peticiones, quejas, reclamos y sugerencias",
  description: "Cómo presentar una petición, queja, reclamo o sugerencia a Vital Bacter.",
  alternates: { canonical: "/legal/pqrs" },
};

async function Canales() {
  const wa = (await getContacto()).whatsapp("Hola, quiero presentar una PQRS.");
  return (
    <ul>
      <li>
        Correo electrónico: <a href={`mailto:${COMERCIANTE.correo}`}>{COMERCIANTE.correo}</a>
      </li>
      <li>
        Teléfono: <a href={`tel:${COMERCIANTE.telefonoEnlace}`}>{COMERCIANTE.telefono}</a> ({COMERCIANTE.horario.toLowerCase()})
      </li>
      <li>
        Por escrito a {COMERCIANTE.direccion}, {COMERCIANTE.ciudad}.
      </li>
      {wa && (
        <li>
          WhatsApp:{" "}
          <a href={wa} target="_blank" rel="noopener noreferrer">
            escribir ahora<span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        </li>
      )}
    </ul>
  );
}

export default function Pqrs() {
  return (
    <LegalPage title="PQRS: peticiones, quejas, reclamos y sugerencias">
      <p>
        Si tiene una petición, queja, reclamo o sugerencia sobre un producto, un pedido o el uso de sus datos
        personales, puede presentarla por los siguientes canales:
      </p>
      <Suspense fallback={<p role="status">Cargando los canales…</p>}>
        <Canales />
      </Suspense>
      <h2>Qué debe incluir</h2>
      <ul>
        <li>Su nombre y un medio de contacto.</li>
        <li>El número de referencia del pedido, si se trata de una compra.</li>
        <li>Una descripción clara de lo ocurrido y de lo que solicita.</li>
        <li>Fotos, si ayudan a explicar el caso (por ejemplo, un producto que llegó dañado).</li>
      </ul>
      <h2>Tiempos de respuesta</h2>
      <p>
        Respondemos en un plazo máximo de 15 días hábiles desde que recibimos su solicitud. La atiende directamente{" "}
        {COMERCIANTE.nombre}. Para consultas y reclamos sobre datos personales
        se aplican los plazos de la{" "}
        <Link href="/legal/privacidad">política de privacidad y tratamiento de datos</Link>.
      </p>
      <h2>Si no queda conforme</h2>
      <p>
        Puede acudir a la Superintendencia de Industria y Comercio (SIC), autoridad de protección al consumidor y de
        protección de datos personales en Colombia.
      </p>
    </LegalPage>
  );
}
