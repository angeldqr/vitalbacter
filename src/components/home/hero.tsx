import Image from "next/image";

const CONFIANZA = [
  { titulo: "Pago seguro", detalle: "Nequi, Daviplata, PSE o tarjeta, con Wompi." },
  { titulo: "Envío por InterRapidísimo", detalle: "A toda Colombia. El flete se paga al recibir." },
  { titulo: "Atención directa", detalle: "Resolvemos sus dudas antes de comprar." },
];

export function Hero() {
  return (
    <section aria-labelledby="titulo-portada" className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-10 md:grid-cols-[1.1fr_0.9fr] md:items-center md:pt-16 lg:gap-20">
      <div>
        <h1 id="titulo-portada" className="titular text-[2.75rem] sm:text-6xl lg:text-7xl">
          Vital Bacter H<sub className="text-[0.55em]">2</sub>O
        </h1>
        <p className="mt-5 max-w-[26ch] font-display text-2xl leading-snug text-tinta sm:text-3xl">
          Agua iónicamente fortalecida con plata coloidal.
        </p>
        <p className="mt-4 max-w-[46ch] text-tinta/85">Hecha en Barranquilla, con envíos a toda Colombia.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#productos" className="btn btn-sol">Ver productos</a>
          <a href="#modo-de-uso" className="btn btn-linea">Cómo se usa</a>
        </div>

        <ul className="mt-12 grid gap-4 border-t border-tinta/15 pt-6 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
          {CONFIANZA.map((c) => (
            <li key={c.titulo} className="border-l-2 border-sol pl-3 text-base leading-snug">
              <strong className="block text-tinta">{c.titulo}</strong>
              <span className="text-tinta/80">{c.detalle}</span>
            </li>
          ))}
        </ul>
      </div>

      <figure className="relative mx-auto w-full max-w-sm md:max-w-none">
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-lg bg-[#080b0d]">
          <span className="anillo" style={{ "--escala": 1, "--demora": "0.2s" } as React.CSSProperties} />
          <span className="anillo" style={{ "--escala": 1.28, "--demora": "0.7s" } as React.CSSProperties} />
          <span className="anillo" style={{ "--escala": 1.58, "--demora": "1.2s" } as React.CSSProperties} />
          <Image
            src="/images/frasco.webp"
            alt="Frasco de vidrio ámbar con atomizador de Vital Bacter H2O"
            width={256}
            height={662}
            priority
            sizes="(min-width: 768px) 40vw, 90vw"
            className="absolute bottom-0 left-1/2 h-[94%] w-auto -translate-x-1/2 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_20%,#000_80%,transparent),linear-gradient(to_bottom,transparent,#000_12%)]"
          />
        </div>
      </figure>
    </section>
  );
}
