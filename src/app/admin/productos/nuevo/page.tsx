import { requireAdmin } from "@/lib/admin/session";
import { ProductForm } from "@/components/admin/product-form";
import { PageHeading } from "@/components/admin/page-heading";

export default async function NewProductPage() {
  await requireAdmin();
  return <><PageHeading title="Crear producto" back={{ href: "/admin/productos", label: "Volver a productos" }} /><ProductForm /></>;
}
