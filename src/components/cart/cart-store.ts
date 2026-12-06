"use client";

import { useSyncExternalStore } from "react";
import { MAX_POR_PRODUCTO } from "@/data/limites";
import type { CartLine } from "@/lib/contracts";

// Carrito en localStorage. Solo guarda producto y cantidad; precios y existencias se leen del catálogo.
const KEY = "vitalbacter:carrito:v1";
const VACIO: CartLine[] = [];

let lines: CartLine[] | null = null;
const listeners = new Set<() => void>();

const esLinea = (l: unknown): l is CartLine =>
  typeof l === "object" &&
  l !== null &&
  Number.isInteger((l as CartLine).productId) &&
  Number.isInteger((l as CartLine).quantity) &&
  (l as CartLine).quantity > 0;

function leer(): CartLine[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(data)
      ? data.filter(esLinea).map((l) => ({ ...l, quantity: Math.min(l.quantity, MAX_POR_PRODUCTO) }))
      : VACIO;
  } catch {
    return VACIO;
  }
}

function guardar(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Sin almacenamiento (modo privado): el carrito vive solo en esta pestaña.
  }
  listeners.forEach((l) => l());
}

// Si otra pestaña cambia el carrito, se vuelve a leer.
function alCambiarAlmacenamiento(e: StorageEvent) {
  if (e.key !== KEY) return;
  lines = null;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", alCambiarAlmacenamiento);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", alCambiarAlmacenamiento);
  };
}

const getSnapshot = () => (lines ??= leer());
const getServerSnapshot = () => VACIO;

export function useCartLines(): CartLine[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** false en el servidor y en la primera pintura; true cuando ya se leyó el carrito del navegador. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export const cartCount = (l: CartLine[]) => l.reduce((n, x) => n + x.quantity, 0);

/**
 * Suma `quantity` unidades (1 por defecto) sin superar las existencias ni el máximo por producto.
 * Devuelve false si ya no cabe ninguna.
 */
export function addToCart(productId: number, stock: number, quantity = 1): boolean {
  const max = Math.min(stock, MAX_POR_PRODUCTO);
  const actual = getSnapshot();
  const enCarrito = actual.find((l) => l.productId === productId)?.quantity ?? 0;
  const nueva = Math.min(enCarrito + Math.max(1, Math.floor(quantity)), max);
  if (nueva <= enCarrito) return false;
  guardar(
    enCarrito
      ? actual.map((l) => (l.productId === productId ? { ...l, quantity: nueva } : l))
      : [...actual, { productId, quantity: nueva }],
  );
  return true;
}

export function setQuantity(productId: number, quantity: number) {
  const q = Math.min(Math.floor(quantity), MAX_POR_PRODUCTO);
  guardar(
    q <= 0
      ? getSnapshot().filter((l) => l.productId !== productId)
      : getSnapshot().map((l) => (l.productId === productId ? { ...l, quantity: q } : l)),
  );
}

export const removeFromCart = (productId: number) => setQuantity(productId, 0);
export const clearCart = () => guardar([]);

// Pedidos recién creados: cada referencia recuerda qué líneas se enviaron, para vaciar solo esas cuando se pague.
const KEY_PEDIDOS = "vitalbacter:pedidos-enviados:v1";
type PedidosEnviados = Record<string, CartLine[]>;

function leerPedidos(): PedidosEnviados {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY_PEDIDOS) ?? "{}");
    return typeof data === "object" && data !== null && !Array.isArray(data) ? (data as PedidosEnviados) : {};
  } catch {
    return {};
  }
}

function guardarPedidos(pedidos: PedidosEnviados) {
  try {
    localStorage.setItem(KEY_PEDIDOS, JSON.stringify(pedidos));
  } catch {
    // Sin almacenamiento: el carrito se quedará como está.
  }
}

/** Se llama al crear el pedido, con la referencia que devolvió el servidor y las líneas enviadas. */
export function rememberOrder(reference: string, sent: CartLine[]) {
  const pedidos = leerPedidos();
  const recientes = Object.entries(pedidos).slice(-4); // solo los últimos 5 pedidos
  guardarPedidos({ ...Object.fromEntries(recientes), [reference]: sent });
}

/**
 * Se llama cuando /pedido/[ref] está pagado. Solo actúa si esta referencia salió de este navegador y solo una vez:
 * quita del carrito las unidades que se pagaron y deja lo que se haya agregado después.
 */
export function settlePaidOrder(reference: string) {
  const pedidos = leerPedidos();
  const sent = pedidos[reference];
  if (!sent) return;
  delete pedidos[reference];
  guardarPedidos(pedidos);
  const restante = getSnapshot()
    .map((l) => {
      const pagado = sent.find((s) => s.productId === l.productId)?.quantity ?? 0;
      return { ...l, quantity: l.quantity - pagado };
    })
    .filter((l) => l.quantity > 0);
  guardar(restante);
}
