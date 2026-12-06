import { getAdminSession } from "@/lib/admin/session";
import { DomainError } from "@/lib/domain/errors";
import { BodyTooLarge, readLimitedBody } from "@/lib/http/body";
import { createRateLimiter } from "@/lib/rate-limit";
import { MAX_IMAGE_BYTES, storeImage } from "@/lib/uploads/images";

const allowUpload = createRateLimiter(20, 60 * 1000);

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return Response.json({ error: "Inicia sesión para subir imágenes." }, { status: 401 });
  const origin = request.headers.get("origin");
  const allowed = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin : new URL(request.url).origin;
  if (!origin || (origin !== allowed && !(process.env.NODE_ENV !== "production" && origin === new URL(request.url).origin))) {
    return Response.json({ error: "Origen no permitido." }, { status: 403 });
  }
  if (!allowUpload(session.user.id)) return Response.json({ error: "Espera un minuto antes de subir más imágenes." }, { status: 429 });
  try {
    const bytes = await readLimitedBody(request, MAX_IMAGE_BYTES + 65536);
    const multipart = new Request(request.url, {
      method: "POST", headers: { "content-type": request.headers.get("content-type") ?? "" }, body: Buffer.from(bytes),
    });
    const form = await multipart.formData();
    const image = form.get("image");
    if (!(image instanceof File)) throw new DomainError("Selecciona una imagen.");
    const imagePath = await storeImage(image);
    return Response.json({ imagePath }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof BodyTooLarge) return Response.json({ error: "La imagen supera el máximo de 5 MB." }, { status: 413 });
    if (error instanceof DomainError) return Response.json({ error: error.message }, { status: 400 });
    console.error("uploads: no se pudo guardar una imagen");
    return Response.json({ error: "No se pudo guardar la imagen." }, { status: 400 });
  }
}
