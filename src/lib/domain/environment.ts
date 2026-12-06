export function validateProductionAuth(environment: { NODE_ENV?: string; BETTER_AUTH_SECRET?: string }): void {
  if (environment.NODE_ENV === "production" && (environment.BETTER_AUTH_SECRET?.trim().length ?? 0) < 32) {
    throw new Error("BETTER_AUTH_SECRET es obligatorio en producción y debe tener al menos 32 caracteres.");
  }
}
