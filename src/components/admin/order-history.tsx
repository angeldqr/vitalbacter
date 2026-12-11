import { BadgeCheck, CircleDot, CreditCard, History, MessageCircle, NotebookPen, ShoppingBag, TriangleAlert, Truck } from "lucide-react";
import type { orderEvents } from "@/lib/db/schema";
import { formatDate, formatMoney, paymentMethodLabel } from "@/lib/admin/presentation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderNoteForm } from "./order-note-form";

type OrderEvent = typeof orderEvents.$inferSelect;

const icons = {
  created: ShoppingBag, payment: CreditCard, status: Truck, alert: TriangleAlert, alert_reviewed: BadgeCheck, note: NotebookPen, contact: MessageCircle,
} satisfies Record<OrderEvent["type"], React.ComponentType<{ className?: string }>>;

export function OrderHistory({ orderId, events }: { orderId: number; events: OrderEvent[] }) {
  return <Card className="lg:col-span-2">
    <CardHeader><CardTitle><h2 className="flex items-center gap-2 text-xl"><History className="size-5 text-lago" aria-hidden="true" />Historial del pedido</h2></CardTitle>
      <CardDescription>Pagos, cambios de estado, contactos y notas internas. Las notas no las ve el cliente.</CardDescription></CardHeader>
    <CardContent className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      {events.length ? <ol className="space-y-4">
        {events.map((event) => {
          const Icon = icons[event.type] ?? CircleDot;
          return <li key={event.id} className="flex gap-3">
            <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${event.type === "alert" ? "bg-destructive/10 text-destructive" : "bg-secondary text-lago"}`}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 border-b border-border pb-4">
              <p className="whitespace-pre-line break-words text-sm font-medium text-foreground [overflow-wrap:anywhere]">{event.detail}</p>
              {event.type === "payment" && <p className="mt-1 text-sm text-muted-foreground">
                {[event.amountCop != null ? formatMoney(event.amountCop) : null, paymentMethodLabel(event.paymentMethod), event.transactionId ? `Transacción ${event.transactionId}` : null]
                  .filter(Boolean).join(" · ")}
              </p>}
              <p className="mt-1 text-xs text-muted-foreground">{formatDate(event.createdAt)} · {event.actor}</p>
            </div>
          </li>;
        })}
      </ol> : <p className="text-sm text-muted-foreground">Este pedido no tiene movimientos registrados.</p>}
      <OrderNoteForm orderId={orderId} className="lg:border-l lg:border-border lg:pl-8" />
    </CardContent>
  </Card>;
}
