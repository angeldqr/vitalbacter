import type { Metadata } from "next";
import { DatosComerciante } from "@/components/datos-comerciante";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Quiénes somos",
  description: "Vital Bacter nació en Barranquilla en 2012. Después de una pausa, en diciembre de 2026 volvemos con venta en línea y envíos a toda Colombia.",
  alternates: { canonical: "/legal/quienes-somos" },
};

export default function QuienesSomos() {
  return (
    <LegalPage title="Quiénes somos">
      <p>
        Vital Bacter es un emprendimiento de Barranquilla que elabora y vende agua iónicamente fortalecida
        con plata coloidal, para uso externo. Lo dirige Mario Quintero Bustillo.
      </p>

      <h2>Cómo empezó</h2>
      <p>
        Todo empezó en 2012. Mario llevaba un tiempo leyendo sobre la plata coloidal y su uso tradicional en el
        cuidado externo, y comenzó a prepararla en casa, en pequeñas cantidades, para su familia. Pronto los vecinos
        del barrio empezaron a pedirle un frasco, y luego los amigos de esos vecinos.
      </p>
      <p>
        Así, sin planearlo, nació Vital Bacter. Durante esos primeros años los pedidos llegaban de boca en boca y por
        mensajes de texto. Los frascos se entregaban en mano en Barranquilla y, poco a poco, también se enviaron a
        otras ciudades del país.
      </p>

      <h2>Una pausa</h2>
      <p>
        En 2018, por motivos personales y familiares, Mario decidió detener la producción. Preferimos parar a
        seguir sin poder atender a cada cliente como se merecía.
      </p>

      <h2>El regreso</h2>
      <p>
        En diciembre de 2026 retomamos el proyecto con la misma receta y la misma forma de trabajar: preparación
        cuidadosa, frascos sellados y trato directo con cada persona. La diferencia es que ahora puede comprar en
        línea, pagar de forma segura con Wompi y recibir su pedido en cualquier lugar de Colombia por
        InterRapidísimo.
      </p>
      <p>
        Seguimos siendo un emprendimiento pequeño. Cuando nos escribe, le responde directamente Mario.
      </p>

      <h2>Datos del comerciante</h2>
      <DatosComerciante />
    </LegalPage>
  );
}
