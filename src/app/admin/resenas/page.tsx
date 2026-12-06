import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { reviews } from "@/lib/db/schema";
import { ReviewForm } from "@/components/admin/proof-form";

export default async function ReviewsPage() {
  await requireAdmin();
  const rows = await db.select().from(reviews).orderBy(asc(reviews.sort), asc(reviews.id));
  return <><h1>Reseñas</h1><p>Publica solo material autorizado y anonimizado. Recorta o difumina datos personales antes de subirlo.</p>
    <details className="admin-panel"><summary>Crear reseña</summary><ReviewForm /></details>
    {!rows.length && <p>No hay reseñas. Usa «Crear reseña» para añadir la primera.</p>}
    {rows.map((review) => <details className="admin-panel" key={review.id}>
      <summary>{review.authorLabel} · {review.published ? "Publicada" : "Oculta"} · Orden {review.sort}</summary>
      <ReviewForm review={review} />
    </details>)}
  </>;
}
