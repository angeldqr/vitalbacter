"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(cambio: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", cambio);
  return () => media.removeEventListener("change", cambio);
}

/** false en el servidor y al hidratar; luego refleja la preferencia del sistema sin desajustes de hidratación. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
