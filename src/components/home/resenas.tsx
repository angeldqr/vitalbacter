import Image from "next/image";
import { connection } from "next/server";
import { MessageSquareQuote, X } from "lucide-react";
import { ImagenAmpliable } from "@/components/imagen-ampliable";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublishedReviews, getPublishedShipmentProofs } from "@/lib/data/catalog";

type Resena = Awaited<ReturnType<typeof getPublishedReviews>>[number];

const COLUMNAS = "columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid";

export function ResenasCargando() {
  return (
    <div className="mt-10 space-y-6 border-t border-border pt-10" role="status" aria-label="Cargando opiniones">
      <Skeleton className="h-24 rounded-2xl bg-escarcha" />
      <Skeleton className="h-40 rounded-2xl bg-escarcha" />
    </div>
  );
}

/** La captura original de la publicación, con nombres y fotos ocultos. */
function Publicacion({ src, autor }: { src: string; autor: string }) {
  const alt = `Publicación original de ${autor}, con nombre y foto ocultos`;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" className="h-auto px-0 text-base">
          <MessageSquareQuote aria-hidden="true" />
          Ver la publicación<span className="sr-only"> de {autor}</span>
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} aria-describedby={undefined} className="max-w-[calc(100%-1.5rem)] rounded-3xl bg-blanco p-2 sm:max-w-3xl">
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <Image src={src} alt={alt} width={760} height={480} sizes="(min-width: 640px) 768px, 95vw" className="mx-auto h-auto max-h-[82dvh] w-auto rounded-2xl" />
        <DialogClose asChild>
          <Button variant="secondary" size="icon-xl" className="absolute top-3 right-3 ring-1 ring-border" aria-label="Cerrar la publicación">
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

function Autor({ r }: { r: Resena }) {
  return (
    <span className="font-semibold text-marino">
      {r.authorLabel}
      {r.city && <span className="font-normal text-acero">, {r.city}</span>}
    </span>
  );
}

/** La primera opinión va destacada en grande; las demás, en columnas separadas por filetes, sin cajas. */
export async function Resenas() {
  await connection();
  const reviews = await getPublishedReviews();
  if (reviews.length === 0) {
    return <p className="mt-6 max-w-[60ch] text-acero">Pronto publicaremos aquí las opiniones de nuestros clientes.</p>;
  }
  const conTexto = reviews.filter((r) => r.text);
  const soloImagen = reviews.filter((r) => !r.text && r.imagePath);
  const [destacada, ...resto] = conTexto;

  return (
    <>
      {destacada && (
        <figure className="mt-10 grid gap-6 border-t border-border pt-10 md:grid-cols-12">
          <blockquote className="font-heading text-2xl leading-snug font-medium tracking-tight text-marino sm:text-3xl md:col-span-9">
            «{destacada.text}»
          </blockquote>
          <figcaption className="flex flex-col items-start gap-1 md:col-span-3 md:items-end md:text-right">
            <Autor r={destacada} />
            {destacada.imagePath && <Publicacion src={destacada.imagePath} autor={destacada.authorLabel} />}
          </figcaption>
        </figure>
      )}
      {resto.length > 0 && (
        <ul className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {resto.map((r) => (
            <li key={r.id} className="border-t border-border py-6">
              <figure>
                <blockquote className="text-lg leading-relaxed text-marino">«{r.text}»</blockquote>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <Autor r={r} />
                  {r.imagePath && <Publicacion src={r.imagePath} autor={r.authorLabel} />}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
      {soloImagen.length > 0 && (
        <div className={`mt-10 ${COLUMNAS}`}>
          {soloImagen.map((r) => (
            <ImagenAmpliable key={r.id} src={r.imagePath!} alt={`Comentario de ${r.authorLabel}`} width={760} height={480}>
              <p className="font-semibold text-marino">{r.authorLabel}</p>
            </ImagenAmpliable>
          ))}
        </div>
      )}
    </>
  );
}

/** Comprobantes de envío publicados; sin comprobantes, un texto corto. */
export async function Envios() {
  await connection();
  const proofs = await getPublishedShipmentProofs();
  return (
    <>
      <h3 className="mt-8 text-2xl text-marino">Envíos</h3>
      {proofs.length > 0 ? (
        <div className={`mt-6 ${COLUMNAS}`}>
          {proofs.map((p) => (
            <ImagenAmpliable key={p.id} src={p.imagePath} alt={p.caption || `Comprobante de envío${p.city ? ` a ${p.city}` : ""}`} width={760} height={540}>
              {(p.city || p.caption) && <p className="text-acero">{[p.city, p.caption].filter(Boolean).join(": ")}</p>}
            </ImagenAmpliable>
          ))}
        </div>
      ) : (
        <p className="mt-3 max-w-[62ch] text-acero">
          Hemos enviado a Barranquilla y a otras ciudades del país. Cada pedido sale con número de guía de InterRapidísimo
          para que pueda rastrearlo.
        </p>
      )}
    </>
  );
}
