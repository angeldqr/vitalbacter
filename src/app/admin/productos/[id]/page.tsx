import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { entityIdSchema } from "@/lib/admin/schemas";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { DeleteProduct } from "@/components/admin/delete-product";
import { ProductForm } from "@/components/admin/product-form";
import { PageHeading } from "@/components/admin/page-heading";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = entityIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [product] = await db.select().from(products).where(eq(products.id, id.data)).limit(1);
  if (!product) notFound();
  return <div className="space-y-6">
    <PageHeading title="Editar producto" description={product.name} back={{ href: "/admin/productos", label: "Volver a productos" }} />
    <ProductForm product={product} />
    <DeleteProduct id={product.id} name={product.name} />
  </div>;
}
