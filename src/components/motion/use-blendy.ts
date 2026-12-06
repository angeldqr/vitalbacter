"use client";

import { createBlendy, type Blendy } from "blendy";
import { useCallback, useEffect, useRef } from "react";

const menosMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Transición de un elemento a otro con Blendy. El origen lleva `data-blendy-from={id}` y el destino
 * `data-blendy-to={id}`, cada uno con un único hijo envoltorio. Con menos movimiento, abre y cierra sin animar.
 * Blendy borra el pointer-events en línea del destino (el que pone Radix): el destino debe llevar la clase pointer-events-auto.
 */
export function useBlendy() {
  const blendy = useRef<Blendy | null>(null);
  const animados = useRef(new Set<string>());
  const cerrando = useRef(new Set<string>());

  useEffect(() => {
    blendy.current = createBlendy({ animation: "dynamic" });
  }, []);

  const open = useCallback((id: string, abrir: () => void) => {
    abrir();
    if (!blendy.current || menosMovimiento()) return;
    blendy.current.update(); // registra orígenes montados después de crear la instancia (streaming, Suspense)
    blendy.current.toggle(id);
    animados.current.add(id);
  }, []);

  const close = useCallback((id: string, cerrar: () => void) => {
    // Si se abrió animado, hay que deshacer la transición aunque ahora se pida menos movimiento:
    // Blendy deja el origen invisible hasta que se llama untoggle.
    // Un cierre en curso se deja terminar: un segundo untoggle corta la animación y deja el origen estirado.
    if (cerrando.current.has(id)) return;
    if (!blendy.current || !animados.current.delete(id)) return cerrar();
    cerrando.current.add(id);
    let hecho = false;
    const fin = () => {
      if (hecho) return;
      hecho = true;
      cerrando.current.delete(id);
      cerrar();
    };
    blendy.current.untoggle(id, fin);
    setTimeout(fin, 700); // Blendy no llama al callback si el destino nunca llegó a registrarse
  }, []);

  return { open, close };
}
