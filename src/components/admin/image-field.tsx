"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function ImageField({ imagePath, required = false }: { imagePath?: string | null; required?: boolean }) {
  const id = useId();
  const [preview, setPreview] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const source = preview || imagePath;
  return <Field>
    <FieldLabel htmlFor={id}>Imagen {required && !imagePath ? "(obligatoria)" : "(opcional)"}</FieldLabel>
    <div className="flex flex-col gap-4 rounded-lg border border-dashed border-input bg-muted/30 p-4 sm:flex-row sm:items-center">
      <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-card">
        {source ? <Image src={source} alt={preview ? "Vista previa de la nueva imagen" : "Imagen actual"} width={112} height={112} className="size-full object-contain" unoptimized />
          : <ImagePlus className="size-7 text-muted-foreground" aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <Input id={id} type="file" name="image" accept="image/jpeg,image/png,image/webp" required={required && !imagePath}
          aria-describedby={`${id}-help`} className="h-auto min-h-11 cursor-pointer border-foreground/60 bg-card py-2"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file && (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
              event.target.value = "";
              setPreview("");
              toast.error("Selecciona una imagen JPG, PNG o WebP de máximo 5 MB.");
              return;
            }
            setPreview(file ? URL.createObjectURL(file) : "");
          }} />
        <FieldDescription id={`${id}-help`}>JPG, PNG o WebP. Máximo 5 MB. Se guarda como WebP optimizado.</FieldDescription>
      </div>
    </div>
    <input type="hidden" name="imagePath" value={imagePath ?? ""} />
    <FieldDescription>No publiques nombres, rostros, teléfonos ni direcciones de clientes.</FieldDescription>
  </Field>;
}
