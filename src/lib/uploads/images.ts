import { randomUUID } from "node:crypto";
import { mkdir, realpath, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve } from "node:path";
import sharp from "sharp";
import { DomainError } from "../domain/errors";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const formats: Record<string, string> = { "image/jpeg": "jpeg", "image/png": "png", "image/webp": "webp" };
export const uploadsDirectory = () => resolve(/* turbopackIgnore: true */ process.env.UPLOADS_DIR ?? "data/uploads");

export async function storeImage(file: File): Promise<string> {
  if (!formats[file.type] || !file.size || file.size > MAX_IMAGE_BYTES) {
    throw new DomainError("Sube una imagen JPG, PNG o WebP de máximo 5 MB.");
  }
  let encoded: Buffer;
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const image = sharp(bytes, { limitInputPixels: 40000000, animated: false, failOn: "warning" });
    const metadata = await image.metadata();
    if (metadata.format !== formats[file.type] || (metadata.pages ?? 1) > 1) throw new Error("format");
    encoded = await image.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer();
  } catch {
    throw new DomainError("El archivo no es una imagen válida. Guarda una copia estática e intenta otra vez.");
  }
  const name = `${randomUUID()}.webp`;
  const directory = uploadsDirectory();
  await mkdir(directory, { recursive: true, mode: 0o750 });
  await writeFile(join(directory, name), encoded, { flag: "wx", mode: 0o640 });
  return `/media/${name}`;
}

export function validMediaPath(parts: string[]): boolean {
  return parts.length === 1 && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.webp$/.test(parts[0]);
}

export async function readImage(parts: string[]): Promise<Buffer | null> {
  if (!validMediaPath(parts)) return null;
  try {
    const root = await realpath(/* turbopackIgnore: true */ uploadsDirectory());
    const path = await realpath(/* turbopackIgnore: true */ join(root, parts[0]));
    const distance = relative(root, path);
    if (distance.startsWith("..") || isAbsolute(distance)) return null;
    return await readFile(/* turbopackIgnore: true */ path);
  } catch (error) {
    if (["ENOENT", "ENOTDIR", "EACCES"].includes((error as NodeJS.ErrnoException).code ?? "")) return null;
    throw error;
  }
}
