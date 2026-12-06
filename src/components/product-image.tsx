import Image from "next/image";
import { productImageSrc } from "@/data/format";
import { cn } from "@/lib/utils";

const MASCARA = "[mask-image:linear-gradient(to_right,transparent,#000_22%,#000_78%,transparent)]";
const FRASCO = "/images/frasco.webp";

/** Imagen del producto en proporción 4:3. El recorte frontal del frasco va sobre fondo oscuro, como en la foto original. */
export function ProductImage({ imagePath, name, sizes, priority = false, className }: { imagePath: string | null; name: string; sizes: string; priority?: boolean; className?: string }) {
  const src = productImageSrc(imagePath);
  if (src === FRASCO) {
    return (
      <div className={cn("flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#080b0d]", className)}>
        <Image src={src} alt={name} width={256} height={662} sizes={sizes} priority={priority} className={`h-full w-auto ${MASCARA}`} />
      </div>
    );
  }
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden bg-escarcha", className)}>
      <Image src={src} alt={name} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}

/** Miniatura cuadrada para listas (carrito y mini-carrito). Decorativa: el nombre va al lado. */
export function ProductThumb({ imagePath, className }: { imagePath: string | null; className?: string }) {
  const src = productImageSrc(imagePath);
  return (
    <div className={cn("relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md", src === FRASCO ? "bg-[#080b0d]" : "bg-escarcha", className)}>
      {src === FRASCO ? (
        <Image src={src} alt="" width={256} height={662} sizes="80px" className="h-full w-auto" />
      ) : (
        <Image src={src} alt="" fill sizes="80px" className="object-cover" />
      )}
    </div>
  );
}
