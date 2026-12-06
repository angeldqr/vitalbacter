"use client";

import { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import type { Review, ShipmentProof } from "@/lib/contracts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ReviewForm, ShipmentForm } from "./proof-form";

function RecordEditor({ title, description, create, children }: {
  title: string; description: string; create: boolean; children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant={create ? "default" : "outline"} className="min-h-11" aria-label={title}>
      {create ? <Plus aria-hidden="true" /> : <Pencil aria-hidden="true" />}{create ? title : "Editar"}
    </Button></DialogTrigger>
    <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader className="pr-12"><DialogTitle className="text-xl">{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
      {children(() => setOpen(false))}
      <DialogClose asChild><Button type="button" variant="ghost" size="icon" className="absolute right-2 top-2 size-11" aria-label="Cerrar formulario"><X aria-hidden="true" /></Button></DialogClose>
    </DialogContent>
  </Dialog>;
}

export function ReviewEditor({ review }: { review?: Review }) {
  return <RecordEditor title={review ? `Editar reseña de ${review.authorLabel}` : "Crear reseña"} create={!review}
    description="Publica solo material autorizado y anonimizado. Recorta o difumina datos personales antes de subirlo.">
    {(close) => <ReviewForm review={review} onSuccess={close} />}
  </RecordEditor>;
}

export function ShipmentEditor({ shipment }: { shipment?: ShipmentProof }) {
  return <RecordEditor title={shipment ? `Editar comprobante${shipment.city ? ` de ${shipment.city}` : ""}` : "Crear comprobante"} create={!shipment}
    description="Oculta nombres, direcciones, teléfonos y códigos de seguimiento antes de publicar una guía.">
    {(close) => <ShipmentForm shipment={shipment} onSuccess={close} />}
  </RecordEditor>;
}
