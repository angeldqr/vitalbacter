"use client";

import { useState } from "react";
import { addOrderNote } from "@/lib/actions/admin";
import { ActionForm } from "./action-form";
import { TextAreaField } from "./form-fields";

export function OrderNoteForm({ orderId, className }: { orderId: number; className?: string }) {
  const [version, setVersion] = useState(0);
  return <ActionForm key={version} action={addOrderNote} label="Guardar nota" className={className} onSuccess={() => setVersion((value) => value + 1)}>
    <input type="hidden" name="id" value={orderId} />
    <TextAreaField name="note" label="Nueva nota interna" required maxLength={2000}
      description="Por ejemplo: «El cliente pidió entregar después de las 5 p. m.»" />
  </ActionForm>;
}
