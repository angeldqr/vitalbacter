/** Marco común de las páginas legales. El aviso se retira cuando un abogado valide los textos. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <p className="border-l-4 border-sol bg-bruma p-3 text-base font-semibold">Documento pendiente de validación legal</p>
      <h1 className="titular mt-6 text-4xl sm:text-5xl">{title}</h1>
      <div className="legal mt-6">{children}</div>
    </div>
  );
}
