import Image from "next/image";
import { connection } from "next/server";
import { RESENAS_ESTATICAS } from "@/data/resenas-estaticas";
import { getPublishedReviews, getPublishedShipmentProofs } from "@/lib/data/catalog";

const COLUMNAS = "columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid";

export function ResenasCargando() {
  return <p className="mt-8 text-tinta/80" role="status">Cargando reseñas…</p>;
}

export async function Resenas() {
  await connection();
  const [reviews, proofs] = await Promise.all([getPublishedReviews(), getPublishedShipmentProofs()]);

  return (
    <>
      {reviews.length > 0 ? (
        <div className={`mt-10 ${COLUMNAS}`}>
          {reviews.map((r) => (
            <figure key={r.id} className="border border-tinta/15 bg-blanco">
              {r.imagePath && (
                <Image
                  src={r.imagePath}
                  alt={r.text || "Comentario de un cliente"}
                  width={760}
                  height={480}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  className="h-auto w-full"
                />
              )}
              {(r.text || r.authorLabel) && (
                <figcaption className="p-4 text-base">
                  {r.text && <blockquote className="text-lg">{r.text}</blockquote>}
                  <p className="mt-2 text-tinta/80">
                    {r.authorLabel}
                    {r.city ? `, ${r.city}` : ""}
                  </p>
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      ) : (
        <div className={`mt-10 ${COLUMNAS}`}>
          {RESENAS_ESTATICAS.map((r) => (
            <figure key={r.src} className="border border-tinta/15 bg-blanco">
              <a href={r.src} target="_blank" rel="noopener noreferrer" aria-label={`Abrir captura a tamaño completo: ${r.alt}`}>
                <Image
                  src={r.src}
                  alt={r.alt}
                  width={r.width}
                  height={r.height}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  className="h-auto w-full"
                />
              </a>
            </figure>
          ))}
        </div>
      )}

      <p className="mt-2 max-w-[70ch] text-base text-tinta/85">
        Experiencias individuales de clientes. Los resultados pueden variar. Ocultamos nombres y fotos para proteger
        la privacidad de quienes opinan.
      </p>

      <h3 className="mt-14 font-display text-3xl text-ambar">Envíos</h3>
      {proofs.length > 0 ? (
        <div className={`mt-6 ${COLUMNAS}`}>
          {proofs.map((p) => (
            <figure key={p.id} className="border border-tinta/15 bg-blanco">
              <Image
                src={p.imagePath}
                alt={p.caption || `Comprobante de envío${p.city ? ` a ${p.city}` : ""}`}
                width={760}
                height={540}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                className="h-auto w-full"
              />
              {(p.city || p.caption) && (
                <figcaption className="p-3 text-base text-tinta/85">
                  {[p.city, p.caption].filter(Boolean).join(": ")}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      ) : (
        <p className="mt-3 max-w-[62ch]">
          Hemos enviado a Barranquilla y a otras ciudades del país. Cada pedido sale con número de guía de
          InterRapidísimo para que pueda rastrearlo.
        </p>
      )}
    </>
  );
}
