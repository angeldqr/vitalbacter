import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getActiveProducts } from "@/lib/data/catalog";
import { SITE_URL } from "@/data/site";

const ESTATICAS = [
  "/",
  "/plata-coloidal",
  "/legal/quienes-somos",
  "/legal/contacto",
  "/legal/privacidad",
  "/legal/terminos",
  "/legal/envios-y-devoluciones",
  "/legal/pqrs",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const products = await getActiveProducts();
  return [
    ...ESTATICAS.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...products.map((p) => ({ url: `${SITE_URL}/productos/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
