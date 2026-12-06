import { saveReview, saveShipment } from "@/lib/actions/admin";
import type { Review, ShipmentProof } from "@/lib/contracts";
import { ActionForm } from "./action-form";
import { ImageField } from "./image-field";

export function ReviewForm({ review }: { review?: Review }) {
  return <ActionForm action={saveReview} label={review ? "Guardar reseña" : "Crear reseña"}>
    {review && <input type="hidden" name="id" value={review.id} />}
    <label>Nombre público (sin datos personales)<input name="authorLabel" required maxLength={80} defaultValue={review?.authorLabel ?? "Cliente de ejemplo"} /></label>
    <label>Texto<textarea name="text" maxLength={2000} defaultValue={review?.text ?? ""} /></label>
    <p>Experiencias individuales de clientes. Los resultados pueden variar. No publiques afirmaciones de curas ni datos de salud.</p>
    <CommonFields row={review} />
    <ImageField imagePath={review?.imagePath} />
  </ActionForm>;
}
export function ShipmentForm({ shipment }: { shipment?: ShipmentProof }) {
  return <ActionForm action={saveShipment} label={shipment ? "Guardar comprobante" : "Crear comprobante"}>
    {shipment && <input type="hidden" name="id" value={shipment.id} />}
    <label>Descripción<textarea name="caption" required maxLength={500} defaultValue={shipment?.caption ?? ""} /></label>
    <CommonFields row={shipment} />
    <ImageField imagePath={shipment?.imagePath} required />
  </ActionForm>;
}
function CommonFields({ row }: { row?: { city: string | null; published: boolean; sort: number } }) {
  return <div className="admin-grid">
    <label>Ciudad<input name="city" maxLength={100} defaultValue={row?.city ?? ""} /></label>
    <label>Orden de aparición<input name="sort" type="number" min={0} step={1} max={1000000000} required defaultValue={row?.sort ?? 0} /></label>
    <label className="admin-check"><input name="published" type="checkbox" defaultChecked={row?.published ?? false} />Publicado en la tienda</label>
  </div>;
}
