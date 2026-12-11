import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";
import { validateProductionAuth } from "./domain/environment";
import { withLockedAdapter } from "./db/write-lock";

validateProductionAuth(process.env);
const adapter = drizzleAdapter(db, { provider: "sqlite" });

export const auth = betterAuth({
  database: (options: Parameters<typeof adapter>[0]) => withLockedAdapter(adapter(options)),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  // Mismo encabezado que usa la tienda; el proxy inverso lo reemplaza siempre por la IP real del visitante.
  advanced: { ipAddress: { ipAddressHeaders: ["x-real-ip"], ipv6Subnet: 64 } },
  rateLimit: {
    enabled: true,
    storage: "memory",
    window: 60,
    max: 60,
    customRules: { "/sign-in/email": { window: 60, max: 5 } },
  },
  session: { cookieCache: { enabled: false }, expiresIn: 60 * 60 * 12 },
  plugins: [nextCookies()],
});
