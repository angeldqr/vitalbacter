import { saveReview, saveShipment } from "@/lib/actions/admin";
import type { Review, ShipmentProof } from "@/lib/contracts";
import { ActionForm } from "./action-form";
import { ImageField } from "./image-field";
import { CheckField, TextAreaField, TextField } from "./form-fields";

export function ReviewForm({ review, onSuccess }: { review?: Review; onSuccess?: () => void }) {
  return <ActionForm action={saveReview} label={review ? "Guardar reseña" : "Crear reseña"} onSuccess={onSuccess}>
    {review && <input type="hidden" name="id" value={review.id} />}
    <TextField label="Nombre público (sin datos personales)" name="authorLabel" required maxLength={80} defaultValue={review?.authorLabel ?? "Cliente de ejemplo"} />
    <TextAreaField label="Texto" name="text" maxLength={2000} defaultValue={review?.text ?? ""} description="Experiencias individuales de clientes. Los resultados pueden variar. No publiques afirmaciones de curas ni datos de salud." />
    <CommonFields row={review} />
    <ImageField imagePath={review?.imagePath} />
  </ActionForm>;
}
export function ShipmentForm({ shipment, onSuccess }: { shipment?: ShipmentProof; onSuccess?: () => void }) {
  return <ActionForm action={saveShipment} label={shipment ? "Guardar comprobante" : "Crear comprobante"} onSuccess={onSuccess}>
    {shipment && <input type="hidden" name="id" value={shipment.id} />}
    <TextAreaField label="Descripción" name="caption" required maxLength={500} defaultValue={shipment?.caption ?? ""} />
    <CommonFields row={shipment} />
    <ImageField imagePath={shipment?.imagePath} required />
  </ActionForm>;
}
function CommonFields({ row }: { row?: { city: string | null; published: boolean; sort: number } }) {
  return <div className="space-y-5">
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField label="Ciudad" name="city" maxLength={100} defaultValue={row?.city ?? ""} />
      <TextField label="Orden de aparición" name="sort" type="number" min={0} step={1} max={1000000000} required defaultValue={row?.sort ?? 0} />
    </div>
    <CheckField label="Publicado en la tienda" name="published" defaultChecked={row?.published ?? false} description="Desactívalo para ocultarlo sin borrar su contenido." />
  </div>;
}
