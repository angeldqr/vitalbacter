import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { entityIdSchema } from "@/lib/admin/schemas";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = entityIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [product] = await db.select().from(products).where(eq(products.id, id.data)).limit(1);
  if (!product) notFound();
  return <><Link href="/admin/productos">Volver a productos</Link><h1>Editar producto</h1><ProductForm product={product} /></>;
}
