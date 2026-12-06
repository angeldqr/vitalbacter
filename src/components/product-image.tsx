import Image from "next/image";
import { productImageSrc } from "@/data/format";

const MASCARA = "[mask-image:linear-gradient(to_right,transparent,#000_22%,#000_78%,transparent)]";

/** Imagen del producto en proporción 4:3. El recorte frontal del frasco va sobre fondo oscuro, como en la foto original. */
export function ProductImage({ imagePath, name, sizes, priority = false }: { imagePath: string | null; name: string; sizes: string; priority?: boolean }) {
  const src = productImageSrc(imagePath);
  if (src === "/images/frasco.webp") {
    return (
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#080b0d]">
        <Image src={src} alt={name} width={256} height={662} sizes={sizes} priority={priority} className={`h-full w-auto ${MASCARA}`} />
      </div>
    );
  }
  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-bruma">
      <Image src={src} alt={name} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
