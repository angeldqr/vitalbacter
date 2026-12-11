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
  const title = cancel ? "Cancelar pedido" : "Marcar como entregado";
  const Icon = cancel ? Ban : PackageCheck;
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant={cancel ? "destructive" : "default"} className="min-h-11">
      <Icon aria-hidden="true" />{title}
    </Button></DialogTrigger>
    <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
      <DialogHeader><DialogTitle className="text-xl">{title}</DialogTitle>
        <DialogDescription>{cancel ? "Confirma la cancelación antes de cambiar el estado del pedido." : "Confirma que el cliente ya recibió su pedido."}</DialogDescription>
      </DialogHeader>
      <ActionForm action={changeOrderStatus} label={cancel ? "Confirmar cancelación" : "Confirmar entrega"} variant={cancel ? "destructive" : "default"}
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

export function OrderActions(props: Props) {
  if (!["pending", "paid", "shipped"].includes(props.status)) return null;
  return <Card>
    <CardHeader><CardTitle><h2 className="text-xl">Gestionar pedido</h2></CardTitle>
      <CardDescription>Registra el despacho o actualiza la entrega.</CardDescription></CardHeader>
    <CardContent className="space-y-6">
      {props.status === "paid" && <ActionForm action={changeOrderStatus} label="Registrar envío">
        <input type="hidden" name="id" value={props.id} /><input type="hidden" name="status" value="shipped" />
        <TextField name="trackingNumber" label="Número de guía" required maxLength={100} pattern="[a-zA-Z0-9 -]+" defaultValue={props.trackingNumber ?? ""}
          description="Guía de InterRapidísimo. Se envía al cliente por correo, si el canal está configurado." />
      </ActionForm>}
      <div className={`flex flex-wrap gap-3 ${props.status === "paid" ? "border-t border-border pt-5" : ""}`}>
        {props.status === "shipped" ? <ConfirmChange {...props} target="delivered" /> : <ConfirmChange {...props} target="cancelled" />}
      </div>
      {props.status === "paid" && <p className="flex items-start gap-2 text-sm text-muted-foreground"><Truck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />El cliente paga el envío contra entrega a InterRapidísimo.</p>}
    </CardContent>
  </Card>;
}
