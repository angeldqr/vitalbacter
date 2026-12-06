import { validateProductionAuth } from "../src/lib/domain/environment.ts";

try {
  // Se ejecuta antes de arrancar el servidor de producción: sin NODE_ENV se valida como producción.
  validateProductionAuth({ ...process.env, NODE_ENV: process.env.NODE_ENV || "production" });
} catch (error) {
  console.error(error instanceof Error ? error.message : "Configuración de autenticación no válida.");
  process.exit(1);
}
