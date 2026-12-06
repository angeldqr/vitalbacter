import { z } from "zod";

export const entityIdSchema = z.coerce.number().int().positive();
const text = (max: number) => z.string().trim().min(1, "Completa este campo.").max(max);
const optionalText = (max: number) => z.string().trim().max(max);
const integer = z.coerce.number().int().min(0).max(1000000000);
export const imagePathSchema = z.string().max(250).refine(
  (value) => value === "" || /^\/media\/[a-f0-9-]{36}\.webp$/.test(value)
    || /^\/images\/[a-zA-Z0-9/_-]+\.(webp|jpg|jpeg|png)$/.test(value),
  "Selecciona una imagen válida.",
);
export const productSchema = z.object({
  slug: text(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones."),
  name: text(150), shortDescription: optionalText(300), description: optionalText(5000),
  priceCop: z.coerce.number().int().min(1).max(1000000000),
  stock: integer, sort: integer, imagePath: imagePathSchema, active: z.boolean(),
});
export const reviewSchema = z.object({
  authorLabel: text(80), text: optionalText(2000), city: optionalText(100),
  imagePath: imagePathSchema, published: z.boolean(), sort: integer,
}).refine((value) => value.text || value.imagePath, "Añade texto o una imagen.");
export const shipmentSchema = z.object({
  imagePath: imagePathSchema.refine(Boolean, "Sube una imagen."),
  city: optionalText(100), caption: text(500), published: z.boolean(), sort: integer,
});
