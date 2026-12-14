import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { formatDate, formatMoney, paymentMethodLabel, statusLabels } from "@/lib/admin/presentation";
import { orderEventsFor } from "@/lib/data/order-history";
import { OrderContact } from "@/components/admin/order-contact";
import { OrderHistory } from "@/components/admin/order-history";
import { db } from "@/lib/db";
import { orderItems, orders } from "@/lib/db/schema";
import { entityIdSchema } from "@/lib/admin/schemas";
import { OrderAlert } from "@/components/admin/order-alert";
import { PageHeading } from "@/components/admin/page-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { OrderActions } from "@/components/admin/order-actions";
import { CreditCard, Package, Truck, UserRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const parsed = entityIdSchema.safeParse((await params).id);
  if (!parsed.success) notFound();
  const [order] = await db.select().from(orders).where(eq(orders.id, parsed.data)).limit(1);
  if (!order) notFound();
  const [items, events] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    orderEventsFor(order.id),
  ]);
  return <>
    <PageHeading title="Detalle del pedido" back={{ href: "/admin", label: "Volver a pedidos" }} action={<StatusBadge status={order.status} />} />
    <div className="-mt-3 mb-6 space-y-1">
      <p className="break-all text-sm font-medium">{order.reference}</p>
      <p className="text-sm text-muted-foreground">Creado el {formatDate(order.createdAt)}</p>
    </div>
    <OrderAlert id={order.id} alert={order.alert} />
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
      <Card><CardHeader><CardTitle><h2 className="flex items-center gap-2 text-xl"><UserRound className="size-5 text-lago" aria-hidden="true" />Cliente</h2></CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <dl className="space-y-3">
            <Detail label="Nombre">{order.firstName} {order.lastName}</Detail>
            <Detail label="Documento">{order.idNumber}</Detail>
            <Detail label="Correo">{order.email}</Detail>
            <Detail label="Celular">{order.phone}</Detail>
            <Detail label="Autorización de datos">{formatDate(order.dataConsentAt)}</Detail>
          </dl>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle><h2 className="flex items-center gap-2 text-xl"><Truck className="size-5 text-lago" aria-hidden="true" />Envío</h2></CardTitle></CardHeader>
        <CardContent><dl className="space-y-3">
          <Detail label="Dirección">{order.address}</Detail>
          <Detail label="Destino">{order.city}, {order.department}</Detail>
          <Detail label="Guía">{order.trackingNumber || "Sin despachar"}</Detail>
          <Detail label="Notas">{order.notes || "Sin notas"}</Detail>
        </dl><p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">El cliente paga el envío contra entrega al recibir el paquete.</p></CardContent>
      </Card>
      <Card className="lg:col-span-2"><CardHeader><CardTitle><h2 className="flex items-center gap-2 text-xl"><Package className="size-5 text-lago" aria-hidden="true" />Artículos</h2></CardTitle></CardHeader>
        <CardContent className="px-0">
          <Table className="min-w-[30rem]"><TableHeader><TableRow className="bg-muted/50"><TableHead className="pl-4">Producto</TableHead><TableHead>Cantidad</TableHead><TableHead>Precio unitario</TableHead><TableHead className="pr-4 text-right">Importe</TableHead></TableRow></TableHeader>
            <TableBody>{items.map((item) => <TableRow key={item.id}><TableCell className="max-w-72 whitespace-normal py-4 pl-4">{item.name}</TableCell><TableCell>{item.quantity}</TableCell><TableCell className="tabular-nums">{formatMoney(item.unitPriceCop)}</TableCell><TableCell className="pr-4 text-right font-medium tabular-nums">{formatMoney(item.unitPriceCop * item.quantity)}</TableCell></TableRow>)}</TableBody>
          </Table>
          <p className="flex items-center justify-between gap-4 px-4 pt-5 text-base"><span>Total productos</span><strong className="text-xl tabular-nums">{formatMoney(order.totalCop)}</strong></p>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle><h2 className="flex items-center gap-2 text-xl"><CreditCard className="size-5 text-lago" aria-hidden="true" />Pago</h2></CardTitle></CardHeader>
        <CardContent><dl className="space-y-3">
          <Detail label="Estado">{statusLabels[order.status]}</Detail>
          <Detail label="Transacción">{order.wompiTransactionId || "Sin confirmar"}</Detail>
          <Detail label="Medio de pago">{paymentMethodLabel(order.paymentMethod)}</Detail>
          <Detail label="Fecha de pago">{order.paidAt ? formatDate(order.paidAt) : "Sin confirmar"}</Detail>
          <Detail label="Total">{formatMoney(order.totalCop)}</Detail>
        </dl></CardContent>
      </Card>
      <OrderActions id={order.id} status={order.status} trackingNumber={order.trackingNumber} />
      <OrderContact id={order.id} reference={order.reference} status={order.status} total={formatMoney(order.totalCop)}
        trackingNumber={order.trackingNumber} firstName={order.firstName} lastName={order.lastName} idNumber={order.idNumber}
        phone={order.phone} email={order.email} address={order.address} city={order.city} department={order.department} notes={order.notes} />
      <OrderHistory orderId={order.id} events={events} />
    </div>
  </>;
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-4"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="min-w-0 break-words text-sm [overflow-wrap:anywhere]">{children}</dd></div>;
}
