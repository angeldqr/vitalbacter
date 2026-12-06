import { DomainError } from "./errors";

export type PricedProduct = {
  id: number;
  name: string;
  priceCop: number;
  stock: number;
  active: boolean;
};
export type OrderLine = {
  productId: number;
  name: string;
  quantity: number;
  unitPriceCop: number;
};

export function toCents(amountCop: number): number {
  if (!Number.isSafeInteger(amountCop) || amountCop <= 0 || !Number.isSafeInteger(amountCop * 100)) {
    throw new DomainError("El precio no es válido.");
  }
  return amountCop * 100;
}

export function calculateOrder(
  lines: readonly { productId: number; quantity: number }[],
  catalog: readonly PricedProduct[],
): { items: OrderLine[]; totalCop: number } {
  if (!lines.length || lines.length > 50) throw new DomainError("Revisa los artículos del carrito.");
  const quantities = new Map<number, number>();
  for (const { productId, quantity } of lines) {
    if (!Number.isSafeInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new DomainError("La cantidad debe estar entre 1 y 99.");
    }
    const combined = (quantities.get(productId) ?? 0) + quantity;
    if (combined > 99) throw new DomainError("La cantidad máxima por producto es 99.");
    quantities.set(productId, combined);
  }
  const items = [...quantities].map(([productId, quantity]) => {
    const product = catalog.find((item) => item.id === productId);
    if (!product?.active) throw new DomainError("Un producto ya no está disponible.");
    if (!Number.isSafeInteger(product.stock) || product.stock < quantity) {
      throw new DomainError(`No hay existencias suficientes de ${product.name}.`);
    }
    toCents(product.priceCop);
    return { productId, name: product.name, quantity, unitPriceCop: product.priceCop };
  });
  const totalCop = items.reduce((total, item) => total + item.quantity * item.unitPriceCop, 0);
  toCents(totalCop);
  return { items, totalCop };
}
