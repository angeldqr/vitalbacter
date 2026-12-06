import { ActionForm } from "./action-form";
import { ImageField } from "./image-field";
import { saveProduct } from "@/lib/actions/admin";
import type { Product } from "@/lib/contracts";

export function ProductForm({ product }: { product?: Product }) {
  return <ActionForm action={saveProduct} label="Guardar producto">
    {product && <input type="hidden" name="id" value={product.id} />}
    <label>Nombre<input name="name" required maxLength={150} defaultValue={product?.name} /></label>
    <label>Identificador para la URL<input name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={product?.slug} />
      <small>Minúsculas y guiones. Ejemplo: spray-60-ml.</small></label>
    <label>Descripción breve<input name="shortDescription" maxLength={300} defaultValue={product?.shortDescription ?? ""} /></label>
    <label>Descripción<textarea name="description" maxLength={5000} defaultValue={product?.description ?? ""} /></label>
    <p className="admin-muted">Describe el producto con prudencia. No prometas curas ni resultados médicos. Indica uso externo y precauciones.</p>
    <div className="admin-grid">
      <label>Precio en COP<input name="priceCop" type="number" min={1} max={1000000000} step={1} required defaultValue={product?.priceCop} /></label>
      <label>Existencias<input name="stock" type="number" min={0} max={1000000000} step={1} required defaultValue={product?.stock ?? 0} /></label>
      <label>Orden de aparición<input name="sort" type="number" min={0} max={1000000000} step={1} required defaultValue={product?.sort ?? 0} /></label>
      <label className="admin-check"><input name="active" type="checkbox" defaultChecked={product?.active ?? false} />Activo en la tienda</label>
    </div>
    <ImageField imagePath={product?.imagePath} />
  </ActionForm>;
}
