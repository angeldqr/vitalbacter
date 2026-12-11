type Environment = Record<string, string | undefined>;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** En producción solo se permite HTTP para pruebas locales; en internet las cookies del panel exigen HTTPS. */
function requireHttps(name: string, value: string | undefined) {
  if (!value) return;
  let url: URL;
  try { url = new URL(value); } catch { throw new Error(`${name} no es una URL válida.`); }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && LOCAL_HOSTS.has(url.hostname))) {
    throw new Error(`${name} debe usar https:// en producción.`);
  }
}

export function validateProductionAuth(environment: Environment): void {
  if (environment.NODE_ENV !== "production") return;
  if ((environment.BETTER_AUTH_SECRET?.trim().length ?? 0) < 32) {
    throw new Error("BETTER_AUTH_SECRET es obligatorio en producción y debe tener al menos 32 caracteres.");
  }
  requireHttps("BETTER_AUTH_URL", environment.BETTER_AUTH_URL);
}

const WOMPI_KEYS = {
  NEXT_PUBLIC_WOMPI_PUBLIC_KEY: { production: "pub_prod_", sandbox: "pub_test_" },
  WOMPI_PRIVATE_KEY: { production: "prv_prod_", sandbox: "prv_test_" },
  WOMPI_INTEGRITY_SECRET: { production: "prod_integrity_", sandbox: "test_integrity_" },
  WOMPI_EVENTS_SECRET: { production: "prod_events_", sandbox: "test_events_" },
} as const;

/** Evita cobrar con llaves de prueba en producción, o mezclar llaves de ambientes distintos. */
export function validatePaymentConfiguration(environment: Environment): void {
  const configured = Object.keys(WOMPI_KEYS).filter((key) => environment[key]);
  if (!configured.length) return;
  const wompi = environment.WOMPI_ENV;
  if (environment.NODE_ENV === "production" && !wompi) {
    throw new Error("Define WOMPI_ENV como production o sandbox de forma explícita.");
  }
  const target = (wompi ?? "sandbox") as "production" | "sandbox";
  if (target !== "production" && target !== "sandbox") throw new Error("WOMPI_ENV debe ser production o sandbox.");
  for (const key of configured) {
    const prefix = WOMPI_KEYS[key as keyof typeof WOMPI_KEYS][target];
    if (!environment[key]!.startsWith(prefix)) throw new Error(`${key} no corresponde al ambiente ${target} de Wompi.`);
  }
  if (environment.NODE_ENV === "production") requireHttps("NEXT_PUBLIC_SITE_URL", environment.NEXT_PUBLIC_SITE_URL);
}

export function wompiKeyMatches(key: keyof typeof WOMPI_KEYS, value: string, target: "production" | "sandbox"): boolean {
  return value.startsWith(WOMPI_KEYS[key][target]);
}
