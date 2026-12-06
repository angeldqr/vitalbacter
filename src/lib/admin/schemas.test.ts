import { expect, it } from "vitest";
import { imagePathSchema, productSchema } from "./schemas";

it("limita imágenes a rutas locales autorizadas", () => {
  expect(imagePathSchema.safeParse("/media/00000000-0000-0000-0000-000000000000.webp").success).toBe(true);
  expect(imagePathSchema.safeParse("/images/ejemplo.webp").success).toBe(true);
  for (const path of ["//localhost/x", "javascript:alert(1)", "/media/../datos.db", "/images/../datos.webp", "https://localhost/x"]) {
    expect(imagePathSchema.safeParse(path).success).toBe(false);
  }
});

it("no admite precios negativos ni fracciones de stock", () => {
  const product = {
    slug: "producto-ejemplo", name: "Producto de ejemplo", shortDescription: "", description: "",
    priceCop: 25000, stock: 5, sort: 0, imagePath: "", active: false,
  };
  expect(productSchema.safeParse(product).success).toBe(true);
  expect(productSchema.safeParse({ ...product, priceCop: -1 }).success).toBe(false);
  expect(productSchema.safeParse({ ...product, stock: 1.5 }).success).toBe(false);
});
