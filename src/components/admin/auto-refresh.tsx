"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Recarga los datos del panel cada cierto tiempo mientras la pestaña está visible, para ver pedidos nuevos sin recargar. */
export function AutoRefresh({ seconds = 30, pending = 0 }: { seconds?: number; pending?: number }) {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") router.refresh(); };
    const timer = window.setInterval(refresh, seconds * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [router, seconds]);
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = pending ? `(${pending}) ${base}` : base;
  }, [pending]);
  return null;
}
