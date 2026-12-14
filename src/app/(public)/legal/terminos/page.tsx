import type { Metadata } from "next";
import Link from "next/link";
import { DatosComerciante } from "@/components/datos-comerciante";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Condiciones de compra y uso del sitio de Vital Bacter.",
  alternates: { canonical: "/legal/terminos" },
};

export default function Terminos() {
  return (
    <LegalPage title="Términos y condiciones">
      <p>
        Al comprar en este sitio usted acepta estos términos. Léalos antes de hacer su pedido.
      </p>

      <h2>Quién vende</h2>
      <DatosComerciante />

      <h2>Los productos</h2>
      <ul>
        <li>Los productos de Vital Bacter son de uso externo. No deben ingerirse.</li>
        <li>La información del sitio es general y no reemplaza la consulta médica. Lea el modo de uso y las precauciones antes de usar el producto.</li>
        <li>Las fotos son de referencia. La venta depende de las existencias.</li>
      </ul>

      <h2>Precios y pago</h2>
      <ul>
        <li>Los precios están en pesos colombianos (COP). El vendedor es persona natural no responsable de IVA, por lo que los precios no incluyen ni cobran IVA.</li>
        <li>El pago se hace en la pasarela Wompi, con Nequi, Daviplata, PSE o tarjeta, según estén disponibles.</li>
        <li>El pedido queda confirmado cuando la pasarela aprueba el pago. Si el pago es rechazado, el pedido no se despacha. Si ve un débito en su cuenta, escríbanos por PQRS con su número de pedido y lo revisamos.</li>
        <li>El valor mostrado en la tienda incluye solo los productos. El valor del envío va por cuenta del cliente y se paga contra entrega al recibir el paquete.</li>
      </ul>

      <h2>Envío, retracto y reversión del pago</h2>
      <p>
        Las condiciones de envío, el derecho de retracto y la reversión del pago están en la página de{" "}
        <Link href="/legal/envios-y-devoluciones">envíos y devoluciones</Link>.
      </p>

      <h2>Garantía legal</h2>
      <p>
        Si el producto llega defectuoso o no corresponde a lo que pidió, escríbanos por los canales de{" "}
        <Link href="/legal/pqrs">PQRS</Link>, con el número de referencia del pedido y fotos. Revisaremos el caso
        conforme al Estatuto del Consumidor (Ley 1480 de 2011).
      </p>

      <h2>Uso del sitio y propiedad intelectual</h2>
      <p>
        El nombre, el logo, los textos y las imágenes del sitio son de Vital Bacter o se usan con autorización. No
        pueden copiarse ni usarse sin permiso.
      </p>

      <h2>Datos personales</h2>
      <p>
        El tratamiento de sus datos se rige por la{" "}
        <Link href="/legal/privacidad">política de privacidad y tratamiento de datos</Link>.
      </p>

      <h2>Ley aplicable</h2>
      <p>Estos términos se rigen por las leyes de la República de Colombia.</p>

      <h2>Cambios</h2>
      <p>Podemos actualizar estos términos. Se aplican los vigentes al momento de su pedido.</p>
    </LegalPage>
  );
}
