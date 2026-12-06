"use client";

import { useState, useTransition } from "react";
import type { AdminResult } from "@/lib/admin/presentation";
import { useRouter } from "next/navigation";

export function ActionForm({ action, children, label = "Guardar cambios" }: {
  action: (form: FormData) => Promise<AdminResult>;
  children: React.ReactNode;
  label?: string;
}) {
  const router = useRouter();
  const [result, setResult] = useState<AdminResult | null>(null);
  const [pending, startTransition] = useTransition();
  return <form className="admin-form" action={(form) => {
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
            setResult({ ok: false, message: body.error ?? "No se pudo subir la imagen." });
            return;
          }
          form.set("imagePath", body.imagePath);
        }
        const saved = await action(form);
        setResult(saved);
        if (saved.ok && saved.destination) router.push(saved.destination);
      } catch {
        setResult({ ok: false, message: "No se pudo guardar. Revisa la conexión y vuelve a entrar si tu sesión venció." });
      }
    });
  }}>
    <fieldset disabled={pending} className="admin-form" style={{ border: 0, padding: 0, margin: 0 }}>{children}</fieldset>
    {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "admin-success" : "admin-error"}>{result.message}</p>}
    <button disabled={pending}>{pending ? "Guardando…" : label}</button>
  </form>;
}
