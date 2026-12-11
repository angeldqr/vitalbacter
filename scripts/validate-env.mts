import { validatePaymentConfiguration, validateProductionAuth } from "../src/lib/domain/environment.ts";

try {
  // Se ejecuta antes de arrancar el servidor de producción: sin NODE_ENV se valida como producción.
  const environment = { ...process.env, NODE_ENV: process.env.NODE_ENV || "production" };
  validateProductionAuth(environment);
  validatePaymentConfiguration(environment);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Configuración no válida.");
  process.exit(1);
}
