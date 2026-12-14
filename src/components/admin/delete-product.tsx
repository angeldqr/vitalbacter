"use client";

import { useState } from "react";
import { Trash2, TriangleAlert } from "lucide-react";
import { deleteProduct } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ActionForm } from "./action-form";

/** Zona de riesgo del producto: borrado definitivo con confirmación. */
export function DeleteProduct({ id, name }: { id: number; name: string }) {
  const [open, setOpen] = useState(false);
  return <Card className="max-w-4xl border-destructive/40">
    <CardHeader className="border-b border-border">
      <CardTitle><h2 className="text-xl text-destructive">Zona de riesgo</h2></CardTitle>
      <CardDescription>Si solo quieres ocultarlo de la tienda, desmárcalo como activo y guárdalo.</CardDescription>
    </CardHeader>
    <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
        Eliminar el producto es definitivo. Los pedidos anteriores conservan su nombre y precio en el historial.
      </p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="min-h-11 shrink-0 text-destructive">
            <Trash2 aria-hidden="true" />Eliminar producto
          </Button>
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">Eliminar «{name}»</DialogTitle>
            <DialogDescription>Esta acción no se puede deshacer. El producto dejará de existir en el catálogo.</DialogDescription>
          </DialogHeader>
          <ActionForm action={deleteProduct} label="Sí, eliminar" variant="destructive" onSuccess={() => setOpen(false)}
            secondaryAction={<DialogClose asChild><Button type="button" variant="outline" className="min-h-11">Volver</Button></DialogClose>}>
            <input type="hidden" name="id" value={id} />
            <p className="text-sm text-muted-foreground">Los pedidos que ya incluyen este producto no se modifican.</p>
          </ActionForm>
        </DialogContent>
      </Dialog>
    </CardContent>
  </Card>;
}
