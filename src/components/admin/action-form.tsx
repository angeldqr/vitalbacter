"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { AdminResult } from "@/lib/admin/presentation";
import { useRouter } from "next/navigation";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ActionForm({ action, children, label = "Guardar cambios", onSuccess, secondaryAction, variant = "default", className = "", compact = false }: {
  action: (form: FormData) => Promise<AdminResult>;
  children: React.ReactNode;
  label?: string;
  onSuccess?: () => void;
  secondaryAction?: React.ReactNode;
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [result, setResult] = useState<AdminResult | null>(null);
  const [pending, startTransition] = useTransition();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      setResult(null);
      try {
        const image = form.get("image");
        form.delete("image");
        if (image instanceof File && image.size) {
          const upload = new FormData();
          upload.set("image", image);
          const response = await fetch("/api/admin/uploads", { method: "POST", body: upload });
          const body = await response.json();
          if (!response.ok) {
            const message = body.error ?? "No se pudo subir la imagen.";
            setResult({ ok: false, message });
            toast.error(message);
            return;
          }
          form.set("imagePath", body.imagePath);
        }
        const saved = await action(form);
        setResult(saved);
        if (saved.ok) {
          toast.success(saved.message);
          onSuccess?.();
          if (saved.destination) router.push(saved.destination);
        } else toast.error(saved.message);
      } catch {
        const message = "No se pudo guardar. Revisa la conexión y vuelve a entrar si tu sesión venció.";
        setResult({ ok: false, message });
        toast.error(message);
      }
    });
  }
  return <form onSubmit={submit} className={`${compact ? "space-y-2" : "space-y-6"} ${className}`} aria-busy={pending}>
    <fieldset disabled={pending} className={compact ? "hidden" : "min-w-0 space-y-6 border-0 p-0"}>{children}</fieldset>
    {result && !result.ok && <Alert variant="destructive"><TriangleAlert aria-hidden="true" /><AlertTitle>No se pudo guardar</AlertTitle><AlertDescription>{result.message}</AlertDescription></Alert>}
    <div className={`flex flex-col-reverse gap-3 sm:flex-row sm:items-center ${compact ? "" : "sm:justify-end"}`}>
      {secondaryAction}
      <Button type="submit" disabled={pending} variant={variant} className="min-h-11 px-5">
        {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />}
        {pending ? "Guardando…" : label}
      </Button>
    </div>
  </form>;
}
