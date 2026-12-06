"use client";

import BlurText from "@/components/BlurText";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";

const CLASES = "font-heading text-[3.1rem] font-semibold leading-[0.98] tracking-[-0.035em] text-marino sm:text-6xl lg:text-[5.5rem]";
const sub = <sub className="text-[0.55em]">2</sub>;
const conSubindice = (palabra: string) => (palabra === "H2O" ? <>H{sub}O</> : palabra);

/** Titular de la portada: se enfoca una vez al cargar; con menos movimiento aparece fijo. */
export function HeroTitular() {
  const reduce = usePrefersReducedMotion();
  if (reduce) {
    return (
      <h1 id="titulo-portada" className={CLASES}>
        Vital Bacter H{sub}O
      </h1>
    );
  }
  return <BlurText as="h1" id="titulo-portada" text="Vital Bacter H2O" trigger="load" delay={140} renderWord={conSubindice} className={CLASES} />;
}
