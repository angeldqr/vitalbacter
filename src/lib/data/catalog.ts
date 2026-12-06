import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { products, reviews, shipmentProofs } from "@/lib/db/schema";
import type { Product, Review, ShipmentProof } from "@/lib/contracts";

export async function getActiveProducts(): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(eq(products.active, true))
    .orderBy(asc(products.sort), asc(products.id));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const [row] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1);
  return row ?? null;
}

export async function getPublishedReviews(): Promise<Review[]> {
  return db.select().from(reviews).where(eq(reviews.published, true)).orderBy(asc(reviews.sort), asc(reviews.id));
}

export async function getPublishedShipmentProofs(): Promise<ShipmentProof[]> {
  return db
    .select()
    .from(shipmentProofs)
    .where(eq(shipmentProofs.published, true))
    .orderBy(asc(shipmentProofs.sort), asc(shipmentProofs.id));
}
