"use client";

import { createAuthClient } from "better-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

const client = createAuthClient();
export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState(false);
  return <div><button type="button" className="admin-secondary" onClick={async () => {
    try {
      const result = await client.signOut();
      if (result.error) setError(true);
      else { router.replace("/admin/login"); router.refresh(); }
    } catch { setError(true); }
  }}>Cerrar sesión</button>{error && <p role="alert">No se pudo cerrar sesión. Intenta otra vez.</p>}</div>;
}
