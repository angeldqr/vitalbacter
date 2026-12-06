"use client";

import { useSyncExternalStore } from "react";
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
    return Array.isArray(data) ? data.filter(esLinea) : VACIO;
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

/** Suma una unidad sin superar `max` (existencias). Devuelve false si ya no caben más. */
export function addToCart(productId: number, max: number): boolean {
  const actual = getSnapshot();
  const enCarrito = actual.find((l) => l.productId === productId)?.quantity ?? 0;
  if (enCarrito >= max) return false;
  guardar(
    enCarrito
      ? actual.map((l) => (l.productId === productId ? { ...l, quantity: enCarrito + 1 } : l))
      : [...actual, { productId, quantity: 1 }],
  );
  return true;
}

export function setQuantity(productId: number, quantity: number) {
  const q = Math.floor(quantity);
  guardar(
    q <= 0
      ? getSnapshot().filter((l) => l.productId !== productId)
      : getSnapshot().map((l) => (l.productId === productId ? { ...l, quantity: q } : l)),
  );
}

export const removeFromCart = (productId: number) => setQuantity(productId, 0);
export const clearCart = () => guardar([]);
