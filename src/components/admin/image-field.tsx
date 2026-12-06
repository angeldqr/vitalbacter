import Image from "next/image";

export function ImageField({ imagePath, required = false }: { imagePath?: string | null; required?: boolean }) {
  return <div>
    {imagePath && <Image src={imagePath} alt="Imagen actual" width={120} height={120} className="admin-image" unoptimized />}
    <input type="hidden" name="imagePath" defaultValue={imagePath ?? ""} />
    <label>Imagen {required && !imagePath ? "(obligatoria)" : "(opcional)"}
      <input type="file" name="image" accept="image/jpeg,image/png,image/webp" required={required && !imagePath} />
    </label>
    <p className="admin-muted">JPG, PNG o WebP. Máximo 5 MB. No publiques nombres, rostros, teléfonos ni direcciones de clientes.</p>
  </div>;
}
