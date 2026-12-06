import { connection } from "next/server";
import { ProductCard } from "@/components/product-card";
import { enlace } from "@/components/styles";
import { Skeleton } from "@/components/ui/skeleton";
import { getContacto } from "@/data/contacto";
import { getActiveProducts } from "@/lib/data/catalog";

export function ProductosCargando() {
  return (
    <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Cargando productos">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-[30rem] rounded-lg bg-bruma" />
      ))}
    </div>
  );
}

export async function Productos() {
  await connection();
  const products = await getActiveProducts();
  const wa = (await getContacto()).whatsapp("Hola, quiero saber qué productos tienen disponibles.");

  if (products.length === 0) {
    return (
      <div className="mt-10 max-w-[60ch] rounded-lg border border-border bg-blanco p-6">
        <p className="font-heading text-2xl text-tinta">Estamos actualizando el catálogo</p>
        <p className="mt-2">
          Por ahora no hay productos disponibles en la tienda.
          {wa && (
            <>
              {" "}
              <a href={wa} target="_blank" rel="noopener noreferrer" className={enlace}>
                Escríbanos por WhatsApp
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>{" "}
              y le contamos qué hay disponible.
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
