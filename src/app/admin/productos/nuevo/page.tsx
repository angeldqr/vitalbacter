import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  await requireAdmin();
  return <><Link href="/admin/productos">Volver a productos</Link><h1>Crear producto</h1><ProductForm /></>;
}
