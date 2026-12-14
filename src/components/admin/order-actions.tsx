"use client";

import { useState } from "react";
import { Ban, PackageCheck, Truck } from "lucide-react";
import type { OrderStatus } from "@/lib/contracts";
import { changeOrderStatus } from "@/lib/actions/admin";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ActionForm } from "./action-form";
import { CheckField, TextField } from "./form-fields";

type Props = { id: number; status: OrderStatus; trackingNumber: string | null };

function ConfirmChange({ id, status, trackingNumber, target }: Props & { target: "cancelled" | "delivered" }) {
  const [open, setOpen] = useState(false);
  const cancel = target === "cancelled";
  const title = cancel ? "Cancelar pedido" : "Pedido entregado";
  const Icon = cancel ? Ban : PackageCheck;
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant={cancel ? "outline" : "default"} size={cancel ? "default" : "lg"}
      className={cancel ? "min-h-11 text-destructive" : "min-h-12 w-full text-base sm:w-auto"}>
      <Icon aria-hidden="true" />{title}
    </Button></DialogTrigger>
    <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
      <DialogHeader><DialogTitle className="text-xl">{title}</DialogTitle>
        <DialogDescription>{cancel ? "Confirma la cancelación antes de cambiar el estado del pedido." : "Confirma que el cliente ya recibió su pedido. Pasará a «Entregado»."}</DialogDescription>
      </DialogHeader>
      <ActionForm action={changeOrderStatus} label={cancel ? "Confirmar cancelación" : "Sí, fue entregado"} variant={cancel ? "destructive" : "default"}
        onSuccess={() => setOpen(false)} secondaryAction={<DialogClose asChild><Button type="button" variant="outline" className="min-h-11">Volver</Button></DialogClose>}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value={target} />
        <input type="hidden" name="trackingNumber" value={trackingNumber ?? ""} />
        {cancel && status === "paid" ? <>
          <Alert><AlertDescription>Cancelar aquí no devuelve el dinero. Haz primero la devolución en Wompi. Se reponen únicamente las existencias asignadas.</AlertDescription></Alert>
          <CheckField name="refundConfirmed" required label="Ya confirmé la devolución del dinero en Wompi" />
        </> : <p className="text-sm text-muted-foreground">{cancel ? "El pedido dejará de estar pendiente. Si recibe un pago después, se mostrará una alerta para revisarlo." : "El pedido quedará registrado como entregado."}</p>}
      </ActionForm>
    </DialogContent>
  </Dialog>;
}

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "pending", label: "Pendiente de pago" },
  { status: "paid", label: "Pagado" },
  { status: "shipped", label: "Enviado" },
  { status: "delivered", label: "Entregado" },
];

/** Avance del pedido: pendiente → pagado → enviado → entregado. */
function Progress({ status }: { status: OrderStatus }) {
  const current = STEPS.findIndex((step) => step.status === status);
  if (current < 0) return null;
  return <ol className="grid grid-cols-4 gap-1" aria-label="Avance del pedido">
    {STEPS.map((step, index) => <li key={step.status} aria-current={index === current ? "step" : undefined}
      className={`border-t-4 pt-2 text-xs font-medium sm:text-sm ${index <= current ? "border-lago text-foreground" : "border-border text-muted-foreground"}`}>
      {step.label}
    </li>)}
  </ol>;
}

export function OrderActions(props: Props) {
  if (!["pending", "paid", "shipped", "delivered", "expired"].includes(props.status)) return null;
  const description = {
    pending: "Esperando el pago del cliente en Wompi. Si no paga en 10 minutos, el pedido se cierra solo.",
    paid: "El cliente ya pagó. Despacha el paquete y pulsa «Pedido enviado».",
    shipped: "El pedido va en camino. Cuando el cliente lo reciba, pulsa «Pedido entregado».",
    delivered: "El pedido fue entregado. No hay más pasos.",
    expired: "El cliente no completó el pago en los 10 minutos siguientes. Si recibiste el pago por otro medio, revísalo en Wompi antes de contactarlo.",
  }[props.status as "pending" | "paid" | "shipped" | "delivered" | "expired"];
  return <Card>
    <CardHeader><CardTitle><h2 className="text-xl">Gestionar pedido</h2></CardTitle>
      <CardDescription>{description}</CardDescription></CardHeader>
    <CardContent className="space-y-6">
      <Progress status={props.status} />
      {props.status === "paid" && <ActionForm action={changeOrderStatus} label="Pedido enviado" className="border-t border-border pt-5">
        <input type="hidden" name="id" value={props.id} /><input type="hidden" name="status" value="shipped" />
        <TextField name="trackingNumber" label="Número de guía (opcional)" maxLength={100} pattern="[a-zA-Z0-9 -]*" defaultValue={props.trackingNumber ?? ""}
          description="Número de guía del envío. Si lo escribes, se envía al cliente por correo." />
      </ActionForm>}
      {props.status === "shipped" && <div className="border-t border-border pt-5"><ConfirmChange {...props} target="delivered" /></div>}
      {["pending", "paid"].includes(props.status) && <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <ConfirmChange {...props} target="cancelled" />
      </div>}
      {["paid", "shipped"].includes(props.status) && <p className="flex items-start gap-2 text-sm text-muted-foreground"><Truck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />El cliente paga el envío contra entrega.</p>}
    </CardContent>
  </Card>;
}
