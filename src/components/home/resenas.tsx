import { connection } from "next/server";
import { ImagenAmpliable } from "@/components/imagen-ampliable";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublishedReviews, getPublishedShipmentProofs } from "@/lib/data/catalog";

const COLUMNAS = "columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid";

export function ResenasCargando() {
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Cargando comentarios y envíos">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-56 rounded-lg bg-bruma" />
      ))}
    </div>
  );
}

function Autor({ label, city }: { label: string; city: string | null }) {
  return (
    <p className="mt-2 text-tinta/80">
      {label}
      {city ? `, ${city}` : ""}
    </p>
  );
}

export async function Resenas() {
  await connection();
  const [reviews, proofs] = await Promise.all([getPublishedReviews(), getPublishedShipmentProofs()]);

  return (
    <>
      {reviews.length > 0 && (
        <>
          <h3 className="mt-10 font-heading text-3xl text-ambar">Lo que cuentan nuestros clientes</h3>
          <div className={`mt-6 ${COLUMNAS}`}>
            {reviews.map((r) =>
              r.imagePath ? (
                <ImagenAmpliable key={r.id} src={r.imagePath} alt={r.text || "Comentario de un cliente sobre su compra o su envío"} width={760} height={480}>
                  {r.text && <blockquote className="text-lg">{r.text}</blockquote>}
                  {r.authorLabel && <Autor label={r.authorLabel} city={r.city} />}
                </ImagenAmpliable>
              ) : (
                <Card key={r.id} className="rounded-lg bg-blanco text-base ring-border">
                  <CardContent className="px-4">
                    {r.text && <blockquote className="text-lg">{r.text}</blockquote>}
                    {r.authorLabel && <Autor label={r.authorLabel} city={r.city} />}
                  </CardContent>
                </Card>
              ),
            )}
          </div>
          <p className="mt-1 max-w-[70ch] text-base text-tinta/85">
            Comentarios de clientes sobre sus compras y envíos. Ocultamos nombres y fotos para proteger la privacidad de
            quienes opinan.
          </p>
        </>
      )}

      <h3 className="mt-14 font-heading text-3xl text-ambar">Envíos</h3>
      {proofs.length > 0 ? (
        <div className={`mt-6 ${COLUMNAS}`}>
          {proofs.map((p) => (
            <ImagenAmpliable key={p.id} src={p.imagePath} alt={p.caption || `Comprobante de envío${p.city ? ` a ${p.city}` : ""}`} width={760} height={540}>
              {(p.city || p.caption) && <p className="text-tinta/85">{[p.city, p.caption].filter(Boolean).join(": ")}</p>}
            </ImagenAmpliable>
          ))}
        </div>
      ) : (
        <p className="mt-3 max-w-[62ch]">
          Hemos enviado a Barranquilla y a otras ciudades del país. Cada pedido sale con número de guía de InterRapidísimo
          para que pueda rastrearlo.
        </p>
      )}
    </>
  );
}
