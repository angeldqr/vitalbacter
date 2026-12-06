import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { JsonLd } from "@/components/json-ld";
import { ProductImage } from "@/components/product-image";
import { enlace, titulo } from "@/components/styles";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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
      <Link href="/#productos" className={`${enlace} inline-flex items-center gap-2`}>
        <ArrowLeft aria-hidden="true" className="size-5" />
        Todos los productos
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        <Card className="self-start rounded-lg border-2 border-ambar/50 bg-blanco p-1.5 ring-0">
          <div className="overflow-hidden rounded-md border border-ambar/25">
            <ProductImage imagePath={p.imagePath} name={p.name} sizes="(min-width: 768px) 45vw, 90vw" priority />
          </div>
        </Card>
        <div>
          <Badge variant="outline" className={`h-7 rounded-md px-2.5 text-sm font-bold ${p.stock > 0 ? "border-agua-profundo/40 text-agua-profundo" : "border-ambar/40 text-ambar"}`}>
            {p.stock > 0 ? "Disponible" : "Agotado"}
          </Badge>
          <h1 className={`${titulo} mt-4`}>{p.name}</h1>
          <p className="mt-5 font-heading text-4xl text-tinta">{formatCop(p.priceCop)}</p>
          <p className="mt-1 text-base text-tinta/85">El envío se paga contra entrega a InterRapidísimo.</p>
          <div className="mt-6 max-w-sm">
            <AddToCartButton productId={p.id} stock={p.stock} name={p.name} withQuantity />
          </div>
          {(p.description || p.shortDescription) && (
            <>
              <Separator className="my-8" />
              <div className="max-w-[62ch] space-y-4">
                {(p.description || p.shortDescription).split(/\n{2,}/).map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            </>
          )}
          <Alert role="note" className="mt-8 rounded-lg border-sol bg-sol/10 px-4 py-3 text-base text-tinta *:[svg]:size-5 *:[svg]:text-ambar">
            <TriangleAlert aria-hidden="true" />
            <AlertDescription className="text-base text-tinta">
              Producto de uso externo. No ingerir. No reemplaza la consulta médica.{" "}
              <Link href="/#modo-de-uso" className={enlace}>
                Lea el modo de uso y las precauciones
              </Link>
              .
            </AlertDescription>
          </Alert>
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
