import { prosa, titulo } from "@/components/styles";
import { VIGENCIA_LEGAL } from "@/data/site";

/** Marco común de las páginas legales. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <h1 className={titulo}>{title}</h1>
      <p className="mt-3 text-base text-marino/80">Vigente desde el {VIGENCIA_LEGAL}.</p>
      <div className={`${prosa} mt-6`}>{children}</div>
    </div>
  );
}
