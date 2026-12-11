import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Envíos y devoluciones",
  description: "Cómo enviamos, derecho de retracto y reversión del pago en compras de Vital Bacter.",
  alternates: { canonical: "/legal/envios-y-devoluciones" },
};

export default function EnviosYDevoluciones() {
  return (
    <LegalPage title="Envíos y devoluciones">
      <h2>Envíos</h2>
      <ul>
        <li>Enviamos a toda Colombia desde Barranquilla, por InterRapidísimo.</li>
        <li>El valor del envío va por cuenta del cliente. Se paga contra entrega, al recibir el paquete; depende de la ciudad de destino y lo cobra la transportadora.</li>
        <li>Cuando despachamos el pedido le enviamos el número de guía para que lo rastree en InterRapidísimo.</li>
        <li>Su pedido llega entre 3 y 5 días hábiles después de confirmado el pago, según el destino.</li>
        <li>Revise el paquete al recibirlo. Si llega dañado o incompleto, avísenos de inmediato por <Link href="/legal/pqrs">PQRS</Link>.</li>
      </ul>

      <h2>Su producto llega sellado</h2>
      <p>
        Todos los frascos salen de Barranquilla con su sello de seguridad intacto. Al recibir el paquete, revise que el
        sello no esté roto ni manipulado antes de abrir el producto. Si nota cualquier problema con el sello, no lo use y
        escríbanos ese mismo día, con una foto, para resolverlo.
      </p>

      <h2>Derecho de retracto</h2>
      <p>
        Según el artículo 47 del Estatuto del Consumidor (Ley 1480 de 2011), en las ventas a distancia usted puede
        retractarse de la compra dentro de los 5 días hábiles siguientes a la entrega del producto.
      </p>
      <ul>
        <li>Debe devolver el producto por los mismos medios y en las mismas condiciones en que lo recibió.</li>
        <li>Los costos de transporte y los demás de la devolución están a cargo del consumidor.</li>
        <li>Le devolvemos todo el dinero pagado, sin descuentos ni retenciones, en un plazo máximo de 30 días calendario desde que ejerció el derecho.</li>
      </ul>
      <h3>Casos en que no aplica el retracto</h3>
      <p>La ley exceptúa estos casos:</p>
      <ol>
        <li>Contratos de prestación de servicios cuya prestación haya comenzado con el acuerdo del consumidor.</li>
        <li>Contratos de suministro de bienes o servicios cuyo precio esté sujeto a fluctuaciones de coeficientes del mercado financiero que el productor no pueda controlar.</li>
        <li>Contratos de suministro de bienes confeccionados conforme a las especificaciones del consumidor o claramente personalizados.</li>
        <li>Contratos de suministro de bienes que, por su naturaleza, no puedan ser devueltos o puedan deteriorarse o caducar con rapidez.</li>
        <li>Contratos de servicios de apuestas y loterías.</li>
        <li>Contratos de adquisición de bienes perecederos.</li>
        <li>Contratos de adquisición de bienes de uso personal.</li>
      </ol>
      <p>
        Para devolver un producto de Vital Bacter debe enviarlo sellado, sin abrir y en las mismas condiciones en que lo
        recibió.
      </p>

      <h2>Reversión del pago</h2>
      <p>
        Si pagó por internet con tarjeta, PSE u otro medio electrónico, el artículo 51 del Estatuto del Consumidor le
        permite pedir la reversión del pago cuando:
      </p>
      <ul>
        <li>fue víctima de fraude,</li>
        <li>la operación no fue solicitada por usted,</li>
        <li>no recibió el producto,</li>
        <li>el producto entregado no corresponde a lo que pidió, o</li>
        <li>el producto llegó defectuoso.</li>
      </ul>
      <p>Para que proceda, dentro de los 5 días hábiles siguientes a la fecha en que supo de la operación o debió recibir el producto, usted debe:</p>
      <ol>
        <li>Presentar la queja ante nosotros, por los canales de <Link href="/legal/pqrs">PQRS</Link>.</li>
        <li>Devolver el producto, cuando sea procedente.</li>
        <li>Notificar la reclamación al emisor del medio de pago que usó (su banco o la entidad de su tarjeta, Nequi o Daviplata).</li>
      </ol>

      <h2>Cómo solicitar una devolución</h2>
      <p>
        Escríbanos por <Link href="/legal/pqrs">PQRS</Link> con el número de referencia del pedido y le indicamos
        cómo enviarnos el producto.
      </p>
    </LegalPage>
  );
}
