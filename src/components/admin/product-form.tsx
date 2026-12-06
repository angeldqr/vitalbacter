import { ActionForm } from "./action-form";
import { ImageField } from "./image-field";
import { saveProduct } from "@/lib/actions/admin";
import type { Product } from "@/lib/contracts";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { CheckField, TextAreaField, TextField } from "./form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ProductForm({ product }: { product?: Product }) {
  return <Card className="max-w-4xl"><CardHeader className="border-b border-border">
    <CardTitle><h2 className="text-xl">Datos del producto</h2></CardTitle>
    <CardDescription>El precio se guarda en pesos colombianos enteros.</CardDescription>
  </CardHeader><CardContent><ActionForm action={saveProduct} label="Guardar producto">
    {product && <input type="hidden" name="id" value={product.id} />}
    <FieldSet><FieldLegend>Información del producto</FieldLegend><FieldGroup>
      <TextField label="Nombre" name="name" required maxLength={150} defaultValue={product?.name} />
      <TextField label="Identificador para la URL" name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={product?.slug} description="Minúsculas y guiones. Ejemplo: spray-60-ml." />
      <TextField label="Descripción breve" name="shortDescription" maxLength={300} defaultValue={product?.shortDescription ?? ""} />
      <TextAreaField label="Descripción" name="description" maxLength={5000} defaultValue={product?.description ?? ""} description="Describe el producto con prudencia. No prometas curas ni resultados médicos. Indica uso externo y precauciones." />
    </FieldGroup></FieldSet>
    <Separator />
    <FieldSet><FieldLegend>Precio y disponibilidad</FieldLegend><FieldGroup>
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Precio en COP" name="priceCop" type="number" min={1} max={1000000000} step={1} required defaultValue={product?.priceCop} />
        <TextField label="Existencias" name="stock" type="number" min={0} max={1000000000} step={1} required defaultValue={product?.stock ?? 0} />
        <TextField label="Orden de aparición" name="sort" type="number" min={0} max={1000000000} step={1} required defaultValue={product?.sort ?? 0} />
      </div>
      <CheckField label="Activo en la tienda" name="active" defaultChecked={product?.active ?? false} description="Si está desactivado, no se muestra en el catálogo público." />
    </FieldGroup></FieldSet>
    <Separator />
    <ImageField imagePath={product?.imagePath} />
  </ActionForm></CardContent></Card>;
}
