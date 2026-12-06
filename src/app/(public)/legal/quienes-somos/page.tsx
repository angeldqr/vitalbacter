import type { Metadata } from "next";
import { DatosComerciante } from "@/components/datos-comerciante";
import { LegalPage } from "@/components/legal-page";
import { PENDIENTE } from "@/data/site";

export const metadata: Metadata = {
  title: "Quiénes somos",
  description: "Vital Bacter es un emprendimiento de Barranquilla que elabora y vende agua iónicamente fortalecida con plata coloidal.",
  alternates: { canonical: "/legal/quienes-somos" },
};

export default function QuienesSomos() {
  return (
    <LegalPage title="Quiénes somos">
      <p>
        Vital Bacter es un emprendimiento de Barranquilla que elabora y vende agua iónicamente fortalecida con plata
        coloidal. Vendemos directamente y enviamos a toda Colombia.
      </p>
      <p>Historia del emprendimiento: {PENDIENTE}.</p>
      <h2>Datos del comerciante</h2>
      <DatosComerciante />
    </LegalPage>
  );
}
