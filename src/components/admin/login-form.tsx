"use client";

import { createAuthClient } from "better-auth/react";
import { useState, type FormEvent } from "react";
import { LoaderCircle, LogIn, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const client = createAuthClient();

export function LoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const result = await client.signIn.email({
        email: String(form.get("email")), password: String(form.get("password")), rememberMe: false, callbackURL: "/admin",
      });
      if (result.error) {
        setError("No pudimos iniciar sesión. Revisa tus datos o espera un minuto si hiciste varios intentos.");
      } else {
        toast.success("Sesión iniciada.");
      }
    } catch {
      setError("No hay conexión. Intenta de nuevo.");
    } finally { setPending(false); }
  }
  return <form onSubmit={submit} className="space-y-5" aria-busy={pending}>
    <Field><FieldLabel htmlFor="admin-email">Correo electrónico</FieldLabel>
      <Input id="admin-email" name="email" type="email" autoComplete="username" required maxLength={254} disabled={pending} className="min-h-11 border-foreground/60" aria-describedby={error ? "admin-login-error" : undefined} />
    </Field>
    <Field><FieldLabel htmlFor="admin-password">Contraseña</FieldLabel>
      <Input id="admin-password" name="password" type="password" autoComplete="current-password" required maxLength={128} disabled={pending} className="min-h-11 border-foreground/60" aria-describedby={error ? "admin-login-error" : undefined} />
    </Field>
    {error && <Alert variant="destructive" id="admin-login-error"><TriangleAlert aria-hidden="true" /><AlertDescription>{error}</AlertDescription></Alert>}
    <Button type="submit" disabled={pending} className="min-h-11 w-full">
      {pending ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <LogIn aria-hidden="true" />}
      {pending ? "Entrando…" : "Entrar al panel"}
    </Button>
  </form>;
}
