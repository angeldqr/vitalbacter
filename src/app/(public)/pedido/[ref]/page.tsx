import type { Metadata } from "next";
import { titulo } from "@/components/styles";
import Link from "next/link";
import { CircleCheck, CircleX, Clock, PackageCheck, TimerOff, Truck, type LucideIcon } from "lucide-react";
import { notFound, unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ClearCartOnPaid } from "@/components/clear-cart-on-paid";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCop } from "@/data/format";
import { getContacto } from "@/data/contacto";
import type { OrderStatus, PublicOrderStatus } from "@/lib/contracts";
import { getOrderStatus } from "@/lib/data/orders";
import { expireUnpaidOrders } from "@/lib/db/order-expiry";

export const metadata: Metadata = { title: "Estado de su pedido", robots: { index: false } };

type Resultado = "pagado" | "enviado" | "entregado" | "pendiente" | "rechazado" | "vencido" | "cancelado";

const RESULTADO: Record<OrderStatus, Resultado> = {
  paid: "pagado",
  shipped: "enviado",
  delivered: "entregado",
  pending: "pendiente",
  declined: "rechazado",
  error: "rechazado",
  voided: "rechazado",
  expired: "vencido",
  cancelled: "cancelado",
};

const TEXTOS: Record<Resultado, { titulo: string; cuerpo: string; icono: LucideIcon; tono: string }> = {
  pagado: {
    titulo: "Pago aprobado",
    cuerpo:
      "Recibimos su pago. Pronto despacharemos su pedido y le avisaremos por correo con el número de guía. El envío se paga al recibir el paquete.",
    icono: CircleCheck,
    tono: "border-lago [&_svg]:text-lago",
  },
  enviado: {
    titulo: "Pedido despachado",
    cuerpo:
      "Su pedido va en camino. Revise su correo: allí le enviamos el número de guía para rastrearlo. El envío se paga al recibir el paquete.",
    icono: Truck,
    tono: "border-lago [&_svg]:text-lago",
  },
  entregado: {
    titulo: "Pedido entregado",
    cuerpo:
      "Marcamos su pedido como entregado. Si algo no llegó como esperaba, escríbanos con su número de pedido y lo revisamos.",
    icono: PackageCheck,
    tono: "border-lago [&_svg]:text-lago",
  },
  pendiente: {
    titulo: "Estamos esperando la confirmación del pago",
    cuerpo:
      "Si pagó con Nequi, apruebe la notificación en su app. Las confirmaciones pueden tardar unos minutos. Esta página no se actualiza sola: vuelva a abrirla en un momento.",
    icono: Clock,
    tono: "border-lago [&_svg]:text-lago",
  },
  rechazado: {
    titulo: "El pago no se completó",
    cuerpo:
      "Puede intentarlo de nuevo con el mismo medio de pago u otro diferente. Si ve un débito en su cuenta, escríbanos con su número de pedido y lo revisamos.",
    icono: CircleX,
    tono: "border-alerta [&_svg]:text-alerta",
  },
  vencido: {
    titulo: "El pedido se cerró por falta de pago",
    cuerpo:
      "El pago debía completarse en los 10 minutos siguientes a la compra y no se registró. Si ya pagó, escríbanos con su número de referencia y lo revisamos; también puede hacer el pedido de nuevo.",
    icono: TimerOff,
    tono: "border-alerta [&_svg]:text-alerta",
  },
  cancelado: {
    titulo: "Este pedido fue cancelado",
    cuerpo: "Si cree que es un error, escríbanos con su número de referencia y lo revisamos.",
    icono: CircleX,
    tono: "border-alerta [&_svg]:text-alerta",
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

  // Si el pedido venció mientras el proceso estaba detenido, se cierra antes de mostrarlo.
  await expireUnpaidOrders();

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
      <Card className="mt-8 max-w-2xl rounded-3xl border-l-4 border-lago bg-blanco text-base ring-border">
        <CardContent className="px-6">
        <Clock aria-hidden="true" className="size-8 text-marino" />
        <p className="mt-3 font-heading tracking-tight font-semibold text-2xl text-marino">No pudimos consultar el estado ahora</p>
        <p className="mt-2">
          Vuelva a abrir esta página en unos minutos. Si ya pagó, su pedido queda registrado con la referencia{" "}
          <strong className="break-all">{ref}</strong>.
        </p>
        </CardContent>
      </Card>
    );
  }

  const resultado = RESULTADO[pedido.status];
  const t = TEXTOS[resultado];
  const Icono = t.icono;

  return (
    <>
      {(resultado === "pagado" || resultado === "enviado" || resultado === "entregado") && (
        <ClearCartOnPaid reference={pedido.reference} />
      )}
      <Card className={`mt-8 max-w-2xl gap-0 rounded-lg border-l-8 bg-blanco py-0 text-base ring-border ${t.tono}`}>
        <CardContent className="p-6" role="status">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
            <Icono aria-hidden="true" className="size-9 shrink-0 sm:mt-1" />
            <div className="min-w-0">
              <p className="font-heading tracking-tight font-semibold text-3xl leading-tight text-marino">{t.titulo}</p>
              <p className="mt-3 text-lg">{t.cuerpo}</p>
              <p className="mt-4">
                Referencia del pedido: <strong className="break-all">{pedido.reference}</strong>
              </p>
            </div>
          </div>
        </CardContent>

        <Separator />

        <CardContent className="p-6">
          <h2 id="titulo-detalle" className="font-heading tracking-tight font-semibold text-2xl text-marino">
            Detalle
          </h2>
          <ul aria-labelledby="titulo-detalle" className="mt-3">
            {pedido.items.map((i) => (
              <li key={i.name} className="flex justify-between gap-4 border-b border-border py-3">
                <span>
                  {i.quantity} × {i.name}
                </span>
                <span className="shrink-0 font-semibold">{formatCop(i.unitPriceCop * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between gap-4 text-xl">
            <span>Total productos</span>
            <strong>{formatCop(pedido.totalCop)}</strong>
          </p>
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-wrap gap-3">
        {(resultado === "rechazado" || resultado === "vencido") && (
          <Button asChild size="xl">
            <Link href="/carrito">Intentar de nuevo</Link>
          </Button>
        )}
        <Button asChild size="xl" variant="outline" className="border-marino/30">
          <Link href="/">Volver al inicio</Link>
        </Button>
        {wa && (
          <Button asChild size="xl" variant="outline" className="border-marino/30">
            <a href={wa} target="_blank" rel="noopener noreferrer">
              Consultar por WhatsApp<span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          </Button>
        )}
      </div>
    </>
  );
}

export default function PedidoPage({ params, searchParams }: PageProps<"/pedido/[ref]">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <h1 className={titulo}>Estado de su pedido</h1>
      <Suspense fallback={<p className="mt-8" role="status">Consultando su pedido…</p>}>
        <Estado params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
