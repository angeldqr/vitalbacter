import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { formatDate, formatMoney, statusLabels } from "@/lib/admin/presentation";
import { db } from "@/lib/db";
import { orderItems, orders } from "@/lib/db/schema";
import { changeOrderStatus } from "@/lib/actions/admin";
import { ActionForm } from "@/components/admin/action-form";
import { entityIdSchema } from "@/lib/admin/schemas";
import { OrderAlert } from "@/components/admin/order-alert";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const parsed = entityIdSchema.safeParse((await params).id);
  if (!parsed.success) notFound();
  const [order] = await db.select().from(orders).where(eq(orders.id, parsed.data)).limit(1);
  if (!order) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return <>
    <Link href="/admin">Volver a pedidos</Link><h1>Detalle del pedido</h1>
    <p style={{ overflowWrap: "anywhere" }}>{order.reference}</p>
    <p><span className="admin-status">{statusLabels[order.status]}</span> · {formatDate(order.createdAt)}</p>
    <OrderAlert id={order.id} alert={order.alert} />
    <section className="admin-panel"><h2>Cliente y entrega</h2><dl className="admin-dl">
      <dt>Nombre</dt><dd>{order.firstName} {order.lastName}</dd>
      <dt>Documento</dt><dd>{order.idNumber}</dd>
      <dt>Correo</dt><dd>{order.email}</dd><dt>Celular</dt><dd>{order.phone}</dd>
      <dt>Destino</dt><dd>{order.address}, {order.city}, {order.department}</dd>
      <dt>Notas</dt><dd>{order.notes || "Sin notas"}</dd>
      <dt>Autorización de datos</dt><dd>{formatDate(order.dataConsentAt)}</dd>
      <dt>Pago</dt><dd>{order.wompiTransactionId ?? "Sin confirmar"} {order.paymentMethod ?? ""}</dd>
      <dt>Guía</dt><dd>{order.trackingNumber ?? "Sin despachar"}</dd>
    </dl>
      {/^[3]\d{9}$/.test(order.phone) && <p><a href={`https://wa.me/57${order.phone}`} target="_blank" rel="noopener noreferrer">Escribir al cliente por WhatsApp</a></p>}
    </section>
    <section className="admin-panel"><h2>Artículos</h2><div className="admin-scroll"><table className="admin-table">
      <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th></tr></thead>
      <tbody>{items.map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.quantity}</td><td>{formatMoney(item.unitPriceCop)}</td></tr>)}</tbody>
    </table></div><p><strong>Total: {formatMoney(order.totalCop)}</strong></p>
      <p>El flete se paga contra entrega a InterRapidísimo.</p></section>
    {["pending", "paid", "shipped"].includes(order.status) && <section className="admin-panel"><h2>Actualizar entrega</h2>
      <ActionForm action={changeOrderStatus} label="Actualizar estado">
        <input type="hidden" name="id" value={order.id} />
        <label>Nuevo estado<select name="status" required>
          {order.status === "paid" && <option value="shipped">Enviado</option>}
          {order.status === "shipped" && <option value="delivered">Entregado</option>}
          {["pending", "paid"].includes(order.status) && <option value="cancelled">Cancelado</option>}
        </select></label>
        <label>Número de guía (obligatorio al enviar)<input name="trackingNumber" maxLength={100} defaultValue={order.trackingNumber ?? ""} /></label>
        {order.status === "paid" && <>
          <p>Cancelar aquí no devuelve el dinero. Haz primero la devolución en Wompi. Al cancelar se reponen las existencias.</p>
          <label className="admin-check"><input type="checkbox" name="refundConfirmed" />Ya confirmé la devolución del dinero, si voy a cancelar.</label>
        </>}
      </ActionForm>
    </section>}
  </>;
}
