import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { JsonLd } from "@/components/json-ld";
import { ProductImage } from "@/components/product-image";
import { formatCop, productImageSrc } from "@/data/format";
import { SITE_NAME, SITE_URL } from "@/data/site";
import { getProductBySlug } from "@/lib/data/catalog";

export async function generateMetadata({ params }: PageProps<"/productos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  await connection();
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Producto no encontrado", robots: { index: false } };
  const description = p.shortDescription || p.description.slice(0, 160) || "Producto de uso externo de Vital Bacter H2O.";
  return {
    title: p.name,
    description,
    alternates: { canonical: `/productos/${p.slug}` },
    openGraph: { title: p.name, description, url: `/productos/${p.slug}`, images: [{ url: productImageSrc(p.imagePath), alt: p.name }] },
  };
}

async function Detalle({ params }: { params: PageProps<"/productos/[slug]">["params"] }) {
  const { slug } = await params;
  await connection();
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const imagen = productImageSrc(p.imagePath);
  const json = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDescription || p.description || undefined,
    image: `${SITE_URL}${imagen}`,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/productos/${p.slug}`,
      priceCurrency: "COP",
      price: p.priceCop,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-16">
      <Link href="/#productos" className="enlace font-semibold">← Todos los productos</Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        <div className="border-2 border-ambar/60 bg-blanco p-1.5">
          <div className="border border-ambar/30">
            <ProductImage imagePath={p.imagePath} name={p.name} sizes="(min-width: 768px) 45vw, 90vw" priority />
          </div>
        </div>
        <div>
          <h1 className="titular text-4xl sm:text-5xl">{p.name}</h1>
          <p className="mt-5 font-display text-4xl text-tinta">{formatCop(p.priceCop)}</p>
          <p className="mt-1 text-base text-tinta/85">
            {p.stock > 0 ? "Disponible. " : "Agotado por ahora. "}
            El envío se paga contra entrega a InterRapidísimo.
          </p>
          <div className="mt-6 max-w-sm">
            <AddToCartButton productId={p.id} stock={p.stock} name={p.name} />
          </div>
          {(p.description || p.shortDescription) && (
            <div className="prosa mt-8">
              {(p.description || p.shortDescription).split(/\n{2,}/).map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          )}
          <p className="mt-8 border-l-4 border-sol bg-bruma p-4 text-base">
            Producto de uso externo. No ingerir. No reemplaza la consulta médica.{" "}
            <Link href="/#modo-de-uso" className="enlace font-semibold">Lea el modo de uso y las precauciones</Link>.
          </p>
        </div>
      </div>
      <JsonLd data={json} />
    </div>
  );
}

export default function ProductoPage({ params }: PageProps<"/productos/[slug]">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-5 py-16" role="status">Cargando producto…</p>}>
      <Detalle params={params} />
    </Suspense>
  );
}
