import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { formatDate, formatMoney, statusLabels } from "@/lib/admin/presentation";
import { db } from "@/lib/db";
import { orders, ORDER_STATUSES } from "@/lib/db/schema";
import type { OrderStatus } from "@/lib/contracts";
import { LogoutButton } from "@/components/admin/logout-button";
import { OrderAlert } from "@/components/admin/order-alert";

export default async function OrdersPage({ searchParams }: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const status = ORDER_STATUSES.includes(query.status as OrderStatus) ? query.status as OrderStatus : undefined;
  const page = Math.min(10000, Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1));
  const rows = await db.select().from(orders).where(status ? eq(orders.status, status) : undefined)
    .orderBy(desc(orders.createdAt), desc(orders.id)).limit(51).offset((page - 1) * 50);
  const pageLink = (value: number) => `/admin?${new URLSearchParams({ ...(status ? { status } : {}), page: String(value) })}`;
  return <>
    <div className="admin-row"><h1>Pedidos</h1><LogoutButton /></div>
    <form className="admin-filter">
      <label>Estado <select name="status" defaultValue={status ?? ""}>
        <option value="">Todos los estados</option>
        {ORDER_STATUSES.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
      </select></label>
      <button>Filtrar pedidos</button>
    </form>
    {!rows.length ? <p>Todavía no hay pedidos con este filtro.</p> : <ul className="admin-list">
      {rows.slice(0, 50).map((order) => <li key={order.id}><div className="admin-row">
        <div><h2><Link href={`/admin/pedidos/${order.id}`}>{order.reference}</Link></h2>
          <p>{order.firstName} {order.lastName} · {order.city}</p><p className="admin-muted">{formatDate(order.createdAt)}</p></div>
        <div><p><strong>{formatMoney(order.totalCop)}</strong></p><span className="admin-status">{statusLabels[order.status]}</span></div>
      </div><OrderAlert id={order.id} alert={order.alert} /></li>)}
    </ul>}
    <nav className="admin-toolbar" aria-label="Páginas de pedidos">
      {page > 1 && <Link href={pageLink(page - 1)}>Página anterior</Link>}
      {rows.length > 50 && <Link href={pageLink(page + 1)}>Página siguiente</Link>}
    </nav>
  </>;
}
