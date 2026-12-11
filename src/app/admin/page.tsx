import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { formatDate, formatMoney, paymentMethodLabel, statusLabels } from "@/lib/admin/presentation";
import { ordersToDispatch } from "@/lib/data/order-history";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { db } from "@/lib/db";
import { orders, ORDER_STATUSES } from "@/lib/db/schema";
import type { OrderStatus } from "@/lib/contracts";
import { OrderAlert } from "@/components/admin/order-alert";
import { PageHeading } from "@/components/admin/page-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { BellRing, ChevronLeft, ChevronRight, Filter, ShoppingCart, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function OrdersPage({ searchParams }: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const status = ORDER_STATUSES.includes(query.status as OrderStatus) ? query.status as OrderStatus : undefined;
  const page = Math.min(10000, Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1));
  const [rows, toDispatch] = await Promise.all([
    db.select().from(orders).where(status ? eq(orders.status, status) : undefined)
      .orderBy(desc(orders.createdAt), desc(orders.id)).limit(51).offset((page - 1) * 50),
    ordersToDispatch(),
  ]);
  const pageLink = (value: number) => `/admin?${new URLSearchParams({ ...(status ? { status } : {}), page: String(value) })}`;
  return <>
    <PageHeading title="Pedidos" description="Consulta pagos, prepara los envíos y revisa las incidencias." />
    <AutoRefresh pending={toDispatch.length} />
    {toDispatch.length > 0 && <Card className="mb-6 gap-0 bg-card ring-2 ring-primary" aria-labelledby="por-despachar">
      <CardHeader className="gap-1 pb-4"><CardTitle><h2 id="por-despachar" className="flex items-center gap-2 text-lg">
        <BellRing className="size-5 text-marino" aria-hidden="true" />Por despachar ({toDispatch.length})</h2></CardTitle>
        <CardDescription className="text-foreground/80">Pedidos pagados sin guía. Abre cada uno para contactar al cliente y registrar el envío.</CardDescription>
      </CardHeader>
      <CardContent><ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {toDispatch.map((order) => <li key={order.id}>
          <Link href={`/admin/pedidos/${order.id}`} className="flex h-full flex-col gap-1 rounded-lg border border-border bg-card p-4 hover:border-lago">
            <span className="flex items-start justify-between gap-3">
              <span className="font-medium text-foreground">{order.firstName} {order.lastName}</span>
              <strong className="shrink-0 tabular-nums">{formatMoney(order.totalCop)}</strong>
            </span>
            <span className="text-sm text-muted-foreground">{order.city}, {order.department}</span>
            <span className="text-sm text-muted-foreground">{paymentMethodLabel(order.paymentMethod)} · pagado {order.paidAt ? formatDate(order.paidAt) : ""}</span>
            {order.alert && <span className="mt-1 flex items-center gap-1.5 text-sm font-medium text-destructive"><TriangleAlert className="size-4" aria-hidden="true" />Requiere revisión</span>}
          </Link>
        </li>)}
      </ul></CardContent>
    </Card>}
    <form className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
      <Field className="sm:max-w-64"><FieldLabel htmlFor="order-status">Estado del pedido</FieldLabel>
        <Select name="status" defaultValue={status ?? "all"}>
          <SelectTrigger id="order-status" className="min-h-11 w-full border-foreground/60 bg-card"><SelectValue /></SelectTrigger>
          <SelectContent><SelectGroup><SelectItem value="all">Todos los estados</SelectItem>
            {ORDER_STATUSES.map((value) => <SelectItem key={value} value={value}>{statusLabels[value]}</SelectItem>)}
          </SelectGroup></SelectContent>
        </Select>
      </Field>
      <Button type="submit" variant="outline" className="min-h-11 bg-card"><Filter aria-hidden="true" />Filtrar pedidos</Button>
    </form>
    {rows.some((order) => order.alert) && <div className="mb-6 grid gap-3">{rows.slice(0, 50).filter((order) => order.alert).map((order) =>
      <OrderAlert key={order.id} id={order.id} alert={order.alert} reference={order.reference} />)}</div>}
    <Card className="gap-0">
      <CardHeader className="gap-1 pb-5"><CardTitle><h2 className="text-lg">{status ? statusLabels[status] : "Todos los pedidos"}</h2></CardTitle>
        <CardDescription>{rows.length ? "Abre un pedido para ver sus artículos y gestionar la entrega." : "Todavía no hay pedidos con este filtro."}</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        {rows.length ? <Table className="min-w-[45rem]">
          <TableHeader><TableRow className="bg-muted/50"><TableHead className="pl-4 sm:pl-6">Pedido y cliente</TableHead><TableHead>Estado</TableHead><TableHead>Total</TableHead><TableHead>Fecha</TableHead><TableHead className="pr-4 text-right sm:pr-6"><span className="sr-only">Acciones</span></TableHead></TableRow></TableHeader>
          <TableBody>{rows.slice(0, 50).map((order) => <TableRow key={order.id}>
            <TableCell className="max-w-72 whitespace-normal py-4 pl-4 sm:pl-6">
              <Link href={`/admin/pedidos/${order.id}`} className="inline-flex items-start gap-1.5 break-all font-medium text-lago underline-offset-4 hover:underline">
                {order.alert && <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-label="Requiere revisión" />}{order.reference}
              </Link>
              <p className="mt-1 text-foreground">{order.firstName} {order.lastName}</p><p className="text-muted-foreground">{order.city}</p>
            </TableCell>
            <TableCell><StatusBadge status={order.status} /></TableCell>
            <TableCell className="font-semibold tabular-nums">{formatMoney(order.totalCop)}</TableCell>
            <TableCell className="text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
            <TableCell className="pr-4 text-right sm:pr-6"><Button asChild variant="outline" className="min-h-11"><Link href={`/admin/pedidos/${order.id}`} aria-label={`Ver pedido ${order.reference}`}>Ver pedido</Link></Button></TableCell>
          </TableRow>)}</TableBody>
        </Table> : <div className="flex flex-col items-center gap-3 px-6 py-12 text-center text-muted-foreground"><ShoppingCart className="size-8" aria-hidden="true" /><p>Los nuevos pedidos aparecerán aquí.</p></div>}
      </CardContent>
    </Card>
    {rows.length > 0 && <p className="mt-3 text-sm text-muted-foreground sm:hidden">Desliza la tabla para ver todos los datos.</p>}
    <nav className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-label="Páginas de pedidos">
      <span className="text-sm text-muted-foreground">Página {page} · {Math.min(rows.length, 50)} pedidos</span>
      <div className="flex gap-2">
        {page > 1 ? <Button asChild variant="outline" className="min-h-11"><Link href={pageLink(page - 1)}><ChevronLeft aria-hidden="true" />Anterior</Link></Button>
          : <Button variant="outline" disabled className="min-h-11"><ChevronLeft aria-hidden="true" />Anterior</Button>}
        {rows.length > 50 ? <Button asChild variant="outline" className="min-h-11"><Link href={pageLink(page + 1)}>Siguiente<ChevronRight aria-hidden="true" /></Link></Button>
          : <Button variant="outline" disabled className="min-h-11">Siguiente<ChevronRight aria-hidden="true" /></Button>}
      </div>
    </nav>
  </>;
}
