import { ProductCard } from "@/components/product-card";
import { connection } from "next/server";
import { getContacto } from "@/data/contacto";
import { getActiveProducts } from "@/lib/data/catalog";

export function ProductosCargando() {
  return <p className="mt-8 text-tinta/80" role="status">Cargando productos…</p>;
}

export async function Productos() {
  await connection();
  const products = await getActiveProducts();
  const wa = (await getContacto()).whatsapp("Hola, quiero saber qué productos tienen disponibles.");

  return (
    <>
      {products.length > 0 ? (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-10 max-w-[60ch] border-l-4 border-sol bg-bruma p-6">
          <p className="font-display text-2xl text-tinta">Estamos actualizando el catálogo</p>
          <p className="mt-2">
            Por ahora no hay productos disponibles en la tienda.
            {wa && (
              <>
                {" "}
                <a href={wa} target="_blank" rel="noopener noreferrer" className="enlace font-semibold">
                  Escríbanos por WhatsApp
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </a>{" "}
                y le contamos qué hay disponible.
              </>
            )}
          </p>
        </div>
      )}
    </>
  );
}
