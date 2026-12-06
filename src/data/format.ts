const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

export const formatCop = (value: number) => cop.format(value);

export function productImageSrc(imagePath: string | null): string {
  if (!imagePath) return "/images/frasco.webp";
  return imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
}
