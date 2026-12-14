import type { Metadata } from "next";
import Link from "next/link";
import { DatosComerciante } from "@/components/datos-comerciante";
import { LegalPage } from "@/components/legal-page";
import { COMERCIANTE } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacidad y tratamiento de datos personales",
  description: "Política de tratamiento de datos personales de Vital Bacter, conforme a la Ley 1581 de 2012.",
  alternates: { canonical: "/legal/privacidad" },
};

export default function Privacidad() {
  return (
    <LegalPage title="Privacidad y tratamiento de datos personales">
      <p>
        Esta política explica cómo Vital Bacter trata los datos personales de quienes compran en este sitio, de
        acuerdo con la Ley 1581 de 2012 y sus decretos reglamentarios.
      </p>

      <h2>Responsable del tratamiento</h2>
      <DatosComerciante />

      <h2>Datos que recogemos</h2>
      <ul>
        <li>Nombre y apellido, número de cédula, correo electrónico y celular.</li>
        <li>Departamento, municipio, dirección de entrega y notas del pedido.</li>
        <li>Fecha y hora de su autorización para tratar sus datos.</li>
      </ul>
      <p>
        No pedimos datos sensibles ni datos de menores de edad. Los datos de su tarjeta o cuenta bancaria los
        procesa directamente la pasarela de pagos Wompi; nosotros no los recibimos ni los guardamos.
      </p>

      <h2>Para qué los usamos</h2>
      <ul>
        <li>Procesar, cobrar y entregar su pedido.</li>
        <li>Enviarle la confirmación del pedido y el número de guía de la transportadora.</li>
        <li>Atender sus peticiones, quejas, reclamos y sugerencias.</li>
        <li>Prevenir fraudes y cumplir obligaciones legales, contables y tributarias.</li>
      </ul>

      <h2>Autorización</h2>
      <p>
        Antes de pagar le pedimos que marque la casilla de autorización. Sin ella no podemos procesar el pedido.
        Guardamos la fecha y hora en que la otorgó. Puede revocarla en cualquier momento, salvo que la ley nos obligue
        a conservar los datos.
      </p>

      <h2>Con quién compartimos sus datos</h2>
      <ul>
        <li>Wompi, para procesar el pago.</li>
        <li>Empresas de mensajería y transporte, para entregar el paquete.</li>
        <li>
          Google (Gmail), para enviarle por correo la confirmación del pago y el número de guía. Google puede procesar
          estos datos en servidores fuera de Colombia, con medidas de seguridad propias.
        </li>
        <li>
          Telegram, solo para avisar al vendedor que entró un pedido nuevo. Ese aviso incluye la referencia, el valor
          y la ciudad de destino, pero no su nombre ni sus datos de contacto.
        </li>
        <li>El proveedor de servidores donde funciona este sitio, que guarda la información de forma segura.</li>
        <li>Autoridades, cuando la ley lo exija.</li>
      </ul>
      <p>No vendemos sus datos personales.</p>

      <h2>Sus derechos</h2>
      <p>Como titular de los datos usted puede:</p>
      <ul>
        <li>Conocer, actualizar y rectificar sus datos.</li>
        <li>Solicitar prueba de la autorización que nos dio.</li>
        <li>Ser informado sobre el uso que damos a sus datos.</li>
        <li>Presentar quejas ante la Superintendencia de Industria y Comercio (SIC).</li>
        <li>Revocar la autorización o solicitar la supresión de sus datos cuando no se respeten los principios y garantías legales.</li>
        <li>Acceder de forma gratuita a sus datos personales.</li>
      </ul>

      <h2>Cómo ejercer sus derechos</h2>
      <p>
        Escriba al correo {COMERCIANTE.correo} o use los canales de la página de <Link href="/legal/pqrs">PQRS</Link>,
        con su nombre, cédula y lo que solicita.
      </p>
      <ul>
        <li>Consultas: las respondemos en máximo 10 días hábiles. Si necesitamos más tiempo, se lo informaremos antes de que venza el plazo y no pasará de 5 días hábiles adicionales.</li>
        <li>Reclamos: los respondemos en máximo 15 días hábiles. Si necesitamos más tiempo, se lo informaremos y no pasará de 8 días hábiles adicionales.</li>
      </ul>

      <h2>Cuánto tiempo guardamos sus datos</h2>
      <p>
        Los conservamos mientras sean necesarios para las finalidades descritas y para cumplir obligaciones legales.
      </p>
      <ul>
        <li>Pedidos pagados: hasta 5 años desde la compra, para atender garantías, reclamos y obligaciones tributarias.</li>
        <li>Pedidos que no se pagaron (abandonados, rechazados o con error): los borramos a los 30 días.</li>
      </ul>

      <h2>Almacenamiento en su navegador</h2>
      <p>
        El sitio guarda en su navegador únicamente el contenido de su carrito de compras. No usamos cookies de
        publicidad ni de seguimiento.
      </p>

      <h2>Cambios a esta política</h2>
      <p>
        Si la modificamos de forma sustancial, publicaremos la nueva versión en esta página antes de aplicarla. La base
        de datos de clientes estará vigente mientras la tienda siga en funcionamiento.
      </p>
    </LegalPage>
  );
}
