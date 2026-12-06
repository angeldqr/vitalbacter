"use client";

import { createAuthClient } from "better-auth/react";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const client = createAuthClient();

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const result = await client.signIn.email({
        email: String(form.get("email")), password: String(form.get("password")), rememberMe: false,
      });
      if (result.error) {
        setError("No pudimos iniciar sesión. Revisa tus datos o espera un minuto si hiciste varios intentos.");
      } else {
        router.replace("/admin");
        router.refresh();
      }
    } catch {
      setError("No hay conexión. Intenta de nuevo.");
    } finally { setPending(false); }
  }
  return <form onSubmit={submit} className="admin-form admin-login">
    <label>Correo<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
    <label>Contraseña<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
    {error && <p role="alert" className="admin-error">{error}</p>}
    <button disabled={pending}>{pending ? "Entrando…" : "Entrar al panel"}</button>
  </form>;
}
