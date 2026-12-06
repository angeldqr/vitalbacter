import Link from "next/link";
import Image from "next/image";
import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { formatMoney } from "@/lib/admin/presentation";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";

export default async function ProductsPage() {
  await requireAdmin();
  const rows = await db.select().from(products).orderBy(asc(products.sort), asc(products.id));
  return <><h1>Productos</h1><Link className="admin-button" href="/admin/productos/nuevo">Crear producto</Link>
    {!rows.length && <p>Crea el primer producto para mostrarlo en la tienda.</p>}
    <ul className="admin-list">{rows.map((product) => <li key={product.id}><div className="admin-row">
      {product.imagePath && <Image src={product.imagePath} alt="" width={120} height={120} className="admin-image" unoptimized />}
      <div style={{ flex: 1 }}><h2><Link href={`/admin/productos/${product.id}`}>{product.name}</Link></h2>
        <p>{formatMoney(product.priceCop)} · {product.stock} unidades</p><p>{product.active ? "Activo" : "Oculto"} · Orden {product.sort}</p></div>
      <Link href={`/admin/productos/${product.id}`}>Editar producto</Link>
    </div></li>)}</ul>
  </>;
}
