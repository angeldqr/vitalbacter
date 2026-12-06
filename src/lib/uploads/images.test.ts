import { mkdtemp, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import sharp from "sharp";
import { afterEach, expect, it, vi } from "vitest";
import { MAX_IMAGE_BYTES, readImage, storeImage, validMediaPath } from "./images";

let directory: string | undefined;
afterEach(async () => {
  vi.unstubAllEnvs();
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = undefined;
});

it.each([["..", "secret.webp"], ["../secret.webp"], ["%2e%2e"], ["x\\secret.webp"], ["x.jpg"], ["data.db"]])("refusa rutas no autorizadas: %j", (...path) => {
  expect(validMediaPath(path)).toBe(false);
});

it("re-encodea a webp, limita dimensiones y sirve solo la imagen creada", async () => {
  const temporary = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Temp", "opencode") : tmpdir();
  directory = await mkdtemp(join(temporary, "vitalbacter-images-"));
  vi.stubEnv("UPLOADS_DIR", directory);
  const source = await sharp({ create: { width: 1800, height: 900, channels: 3, background: "#eef2f3" } }).png().toBuffer();
  const path = await storeImage(new File([new Uint8Array(source)], "ejemplo.png", { type: "image/png" }));
  const result = await readImage([path.split("/").at(-1)!]);
  expect(result).not.toBeNull();
  const metadata = await sharp(result!).metadata();
  expect(metadata.format).toBe("webp");
  expect(metadata.width).toBe(1600);
  expect(metadata.height).toBe(800);
  expect(metadata.exif).toBeUndefined();
  expect(await readdir(directory)).toHaveLength(1);
  expect(await readImage(["..", "secret"])).toBeNull();
});

it("rechaza archivos falsos, formatos no permitidos y tamaño excesivo", async () => {
  await expect(storeImage(new File(["no es imagen"], "ejemplo.jpg", { type: "image/jpeg" }))).rejects.toThrow();
  await expect(storeImage(new File(["<svg/>"], "ejemplo.svg", { type: "image/svg+xml" }))).rejects.toThrow();
  await expect(storeImage(new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], "grande.jpg", { type: "image/jpeg" }))).rejects.toThrow();
});

it("acepta una foto JPEG válida con orientación de cámara y elimina metadatos", async () => {
  const temporary = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Temp", "opencode") : tmpdir();
  directory = await mkdtemp(join(temporary, "vitalbacter-photo-"));
  vi.stubEnv("UPLOADS_DIR", directory);
  const jpeg = await sharp({ create: { width: 120, height: 80, channels: 3, background: "#eef2f3" } })
    .withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const path = await storeImage(new File([new Uint8Array(jpeg)], "ejemplo.jpg", { type: "image/jpeg" }));
  const metadata = await sharp((await readImage([path.split("/").at(-1)!]))!).metadata();
  expect(metadata.width).toBe(80);
  expect(metadata.height).toBe(120);
  expect(metadata.exif).toBeUndefined();
});
