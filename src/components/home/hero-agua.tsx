"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const RippleGrid = dynamic(() => import("@/components/RippleGrid"), { ssr: false });

let webgl: boolean | undefined;
const tieneWebgl = () => (webgl ??= !!document.createElement("canvas").getContext("webgl2"));
const sinSuscripcion = () => () => {};

/** Retícula de agua alrededor del frasco. Con menos movimiento o sin WebGL queda una retícula fija equivalente. */
export function HeroAgua({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const reduce = usePrefersReducedMotion();
  const puede = useSyncExternalStore(sinSuscripcion, tieneWebgl, () => false);
  const animar = puede && !reduce;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={cn("pointer-events-none", className)}>
      {animar ? (
        <RippleGrid
          lightMode
          color="#2c6e8a"
          opacity={0.75}
          cellSize={44}
          lineWidth={1}
          glow={0.35}
          autoRipple="center"
          rippleInterval={3.2}
          rippleStrength={1.25}
          mouseInteraction
          clickRipple
          fade={0.9}
          paused={!visible}
          dpr={Math.min(window.devicePixelRatio || 1, window.matchMedia("(max-width: 767px)").matches ? 1.5 : 2)}
        />
      ) : (
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgb(44_110_138/0.18)_1px,transparent_1px),linear-gradient(to_bottom,rgb(44_110_138/0.18)_1px,transparent_1px)] [background-position:center] [background-size:44px_44px] [mask-image:radial-gradient(closest-side,#000_30%,transparent)]" />
      )}
    </div>
  );
}
