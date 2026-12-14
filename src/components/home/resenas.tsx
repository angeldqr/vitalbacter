import { connection } from "next/server";
import { ImagenAmpliable } from "@/components/imagen-ampliable";
import { getPublishedShipmentProofs } from "@/lib/data/catalog";

const COLUMNAS = "columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid";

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
          Hemos enviado a Barranquilla y a otras ciudades del país. Cada pedido sale con número de guía de la transportadora
          para que pueda rastrearlo.
        </p>
      )}
    </>
  );
}
