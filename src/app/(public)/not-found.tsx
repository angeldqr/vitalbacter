import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:py-24">
      <h1 className="titular text-4xl sm:text-5xl">No encontramos esta página</h1>
      <p className="mt-5 max-w-[56ch]">
        Es posible que el enlace haya cambiado o que el producto ya no esté disponible.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-sol">Ir al inicio</Link>
        <Link href="/#productos" className="btn btn-linea">Ver productos</Link>
      </div>
    </div>
  );
}
