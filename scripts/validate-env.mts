import { validateProductionAuth } from "../src/lib/domain/environment.ts";

try {
  validateProductionAuth(process.env);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Configuración de autenticación no válida.");
  process.exit(1);
}
