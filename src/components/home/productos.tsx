import { connection } from "next/server";
import { ProductCard } from "@/components/product-card";
import { enlace } from "@/components/styles";
import { Skeleton } from "@/components/ui/skeleton";
import { getContacto } from "@/data/contacto";
import { getActiveProducts } from "@/lib/data/catalog";

export function ProductosCargando() {
  return (
    <div className="grid gap-6 sm:grid-cols-2" role="status" aria-label="Cargando productos">
      {[0, 1].map((i) => (
        <Skeleton key={i} className="h-[30rem] rounded-3xl bg-escarcha" />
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
      <div className="max-w-[60ch] rounded-3xl bg-blanco p-6 ring-1 ring-border">
        <p className="font-heading tracking-tight font-semibold text-2xl text-marino">Estamos actualizando el catálogo</p>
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
    <div className="grid gap-6 sm:grid-cols-2">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
