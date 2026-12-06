import type { Metadata } from "next";
import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ClearCartOnPaid } from "@/components/clear-cart-on-paid";
import { formatCop } from "@/data/format";
import { getContacto } from "@/data/contacto";
import type { OrderStatus, PublicOrderStatus } from "@/lib/contracts";
import { getOrderStatus } from "@/lib/data/orders";

export const metadata: Metadata = { title: "Estado de su pedido", robots: { index: false } };

type Resultado = "pagado" | "enviado" | "entregado" | "pendiente" | "rechazado" | "cancelado";

const RESULTADO: Record<OrderStatus, Resultado> = {
  paid: "pagado",
  shipped: "enviado",
  delivered: "entregado",
  pending: "pendiente",
  declined: "rechazado",
  error: "rechazado",
  voided: "rechazado",
  cancelled: "cancelado",
};

const TEXTOS: Record<Resultado, { titulo: string; cuerpo: string; borde: string }> = {
  pagado: {
    titulo: "Pago aprobado",
    cuerpo:
      "Recibimos su pago. Pronto despacharemos su pedido y le avisaremos por correo con el número de guía de InterRapidísimo. El envío se paga al recibir el paquete.",
    borde: "border-agua-profundo",
  },
  enviado: {
    titulo: "Pedido despachado",
    cuerpo:
      "Su pedido va en camino con InterRapidísimo. Revise su correo: allí le enviamos el número de guía para rastrearlo. El envío se paga al recibir el paquete.",
    borde: "border-agua-profundo",
  },
  entregado: {
    titulo: "Pedido entregado",
    cuerpo:
      "Marcamos su pedido como entregado. Si algo no llegó como esperaba, escríbanos con su número de pedido y lo revisamos.",
    borde: "border-agua-profundo",
  },
  pendiente: {
    titulo: "Estamos esperando la confirmación del pago",
    cuerpo:
      "Si pagó con Nequi, apruebe la notificación en su app. Las confirmaciones pueden tardar unos minutos. Esta página no se actualiza sola: vuelva a abrirla en un momento.",
    borde: "border-sol",
  },
  rechazado: {
    titulo: "El pago no se completó",
    cuerpo:
      "Puede intentarlo de nuevo con el mismo medio de pago u otro diferente. Si ve un débito en su cuenta, escríbanos con su número de pedido y lo revisamos.",
    borde: "border-alerta",
  },
  cancelado: {
    titulo: "Este pedido fue cancelado",
    cuerpo: "Si cree que es un error, escríbanos con su número de referencia y lo revisamos.",
    borde: "border-alerta",
  },
};

/** El contacto es un extra: si falla su lectura, la página sigue mostrando el estado. */
async function enlaceWhatsApp(texto: string): Promise<string | null> {
  try {
    return (await getContacto()).whatsapp(texto);
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

async function Estado({ params, searchParams }: { params: PageProps<"/pedido/[ref]">["params"]; searchParams: PageProps<"/pedido/[ref]">["searchParams"] }) {
  const { ref } = await params;
  const sp = await searchParams;
  const id = typeof sp.id === "string" ? sp.id : undefined;

  await connection(); // fuera del try: no debe tragarse la señal de Next en el prerender

  let pedido: PublicOrderStatus | null = null;
  let fallo = false;
  try {
    pedido = await getOrderStatus(ref, id);
  } catch (error) {
    unstable_rethrow(error);
    fallo = true;
  }
  if (!fallo && !pedido) notFound();

  const wa = await enlaceWhatsApp(`Hola, quiero consultar mi pedido ${ref}.`);

  if (fallo || !pedido) {
    return (
      <div className="mt-8 max-w-[62ch] border-l-4 border-sol bg-bruma p-6">
        <p className="font-display text-2xl text-tinta">No pudimos consultar el estado ahora</p>
        <p className="mt-2">
          Vuelva a abrir esta página en unos minutos. Si ya pagó, su pedido queda registrado con la referencia{" "}
          <strong>{ref}</strong>.
        </p>
      </div>
    );
  }

  const resultado = RESULTADO[pedido.status];
  const t = TEXTOS[resultado];

  return (
    <>
      {(resultado === "pagado" || resultado === "enviado" || resultado === "entregado") && (
        <ClearCartOnPaid reference={pedido.reference} />
      )}
      <div className={`mt-8 max-w-[62ch] border-l-8 bg-blanco p-6 ${t.borde}`} role="status">
        <p className="font-display text-3xl text-tinta">{t.titulo}</p>
        <p className="mt-3">{t.cuerpo}</p>
        <p className="mt-4 text-base">
          Referencia del pedido: <strong>{pedido.reference}</strong>
        </p>
      </div>

      <section aria-labelledby="titulo-detalle" className="mt-10 max-w-[62ch]">
        <h2 id="titulo-detalle" className="font-display text-2xl text-ambar">Detalle</h2>
        <ul className="mt-3 border-b border-tinta/15">
          {pedido.items.map((i) => (
            <li key={i.name} className="flex justify-between gap-4 border-t border-tinta/15 py-3">
              <span>{i.quantity} × {i.name}</span>
              <span className="shrink-0 font-semibold">{formatCop(i.unitPriceCop * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex justify-between gap-4 text-xl">
          <span>Total productos</span>
          <strong>{formatCop(pedido.totalCop)}</strong>
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        {resultado === "rechazado" && <Link href="/carrito" className="btn btn-sol">Intentar de nuevo</Link>}
        <Link href="/" className="btn btn-linea">Volver al inicio</Link>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-linea">
            Consultar por WhatsApp<span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        )}
      </div>
    </>
  );
}

export default function PedidoPage({ params, searchParams }: PageProps<"/pedido/[ref]">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <h1 className="titular text-4xl sm:text-5xl">Estado de su pedido</h1>
      <Suspense fallback={<p className="mt-8" role="status">Consultando su pedido…</p>}>
        <Estado params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
