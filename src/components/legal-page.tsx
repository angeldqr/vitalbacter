import { Info } from "lucide-react";
import { prosa, titulo } from "@/components/styles";
import { Alert, AlertDescription } from "@/components/ui/alert";

/** Marco común de las páginas legales. El aviso se retira cuando un abogado valide los textos. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <Alert role="note" className="rounded-2xl border-lago/25 bg-accent px-4 py-3 text-base *:[svg]:size-5 *:[svg]:text-marino">
        <Info aria-hidden="true" />
        <AlertDescription className="text-base font-semibold text-marino">Documento pendiente de validación legal</AlertDescription>
      </Alert>
      <h1 className={`${titulo} mt-6`}>{title}</h1>
      <div className={`${prosa} mt-6`}>{children}</div>
    </div>
  );
}
