import Link from "next/link";
import { titulo } from "@/components/styles";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:py-24">
      <h1 className={titulo}>No encontramos esta página</h1>
      <p className="mt-5 max-w-[56ch]">Es posible que el enlace haya cambiado o que el producto ya no esté disponible.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="xl">
          <Link href="/">Ir al inicio</Link>
        </Button>
        <Button asChild size="xl" variant="outline" className="border-marino/30">
          <Link href="/#productos">Ver productos</Link>
        </Button>
      </div>
    </div>
  );
}
