import { beforeEach, describe, expect, it, vi } from "vitest";
import { reconcile } from "@/components/cart/cart-rows";
import { MAX_POR_PRODUCTO } from "@/data/limites";

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

async function cargarStore() {
  vi.resetModules();
  vi.stubGlobal("localStorage", fakeStorage());
  return import("@/components/cart/cart-store");
}

const producto = (id: number, stock: number) => ({ id, slug: `p${id}`, name: `Producto ${id}`, priceCop: 1000, stock, imagePath: null });

describe("carrito", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("no pasa de 99 unidades por producto aunque haya más existencias", async () => {
    const store = await cargarStore();
    for (let i = 0; i < MAX_POR_PRODUCTO + 5; i++) store.addToCart(1, 500);
    expect(store.addToCart(1, 500)).toBe(false);
    store.setQuantity(1, 500);
    expect(reconcile([{ productId: 1, quantity: 500 }], [producto(1, 500)]).rows[0].quantity).toBe(MAX_POR_PRODUCTO);
  });

  it("agrega varias unidades sin pasar de las existencias", async () => {
    const store = await cargarStore();
    expect(store.addToCart(1, 5, 3)).toBe(true);
    expect(store.addToCart(1, 5, 4)).toBe(true); // solo caben 2 más
    expect(store.addToCart(1, 5, 1)).toBe(false);
    expect(JSON.parse(localStorage.getItem("vitalbacter:carrito:v1")!)).toEqual([{ productId: 1, quantity: 5 }]);
  });

  it("reconcile informa de productos quitados y cantidades reducidas", () => {
    const r = reconcile(
      [{ productId: 1, quantity: 3 }, { productId: 2, quantity: 1 }, { productId: 9, quantity: 1 }],
      [producto(1, 1), producto(2, 0)],
    );
    expect(r.rows).toEqual([{ product: producto(1, 1), quantity: 1 }]);
    expect(r.adjusted).toEqual([{ name: "Producto 1", from: 3, to: 1 }]);
    expect(r.unavailable.map((u) => u.productId)).toEqual([2, 9]);
  });

  it("al pagar un pedido solo quita lo que se pagó y solo una vez", async () => {
    const store = await cargarStore();
    store.setQuantity(1, 2);
    store.addToCart(2, 10);
    store.rememberOrder("VB-A", [{ productId: 1, quantity: 2 }]);
    store.addToCart(3, 10); // compra nueva después de enviar el pedido
    store.settlePaidOrder("VB-A");
    expect(JSON.parse(localStorage.getItem("vitalbacter:carrito:v1")!)).toEqual([
      { productId: 2, quantity: 1 },
      { productId: 3, quantity: 1 },
    ]);
    store.addToCart(1, 10);
    store.settlePaidOrder("VB-A"); // segunda vez: ya se consumió
    expect(JSON.parse(localStorage.getItem("vitalbacter:carrito:v1")!)).toContainEqual({ productId: 1, quantity: 1 });
  });

  it("un pedido que no salió de este navegador no toca el carrito", async () => {
    const store = await cargarStore();
    store.addToCart(1, 10);
    store.settlePaidOrder("VB-VIEJO");
    expect(JSON.parse(localStorage.getItem("vitalbacter:carrito:v1")!)).toEqual([{ productId: 1, quantity: 1 }]);
  });
});
