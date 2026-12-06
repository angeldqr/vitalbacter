# Vital Bacter

Sitio web y tienda de Vital Bacter H2O (plata coloidal): catálogo, compra con Nequi, Daviplata, PSE o tarjeta vía Wompi, reseñas de clientes y panel administrativo para el dueño.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- SQLite (libsql) + Drizzle ORM
- Better Auth para el panel administrativo
- Wompi Web Checkout para pagos
- Docker Compose para producción

## Requisitos

- Node.js 24 o superior
- pnpm 10

## Puesta en marcha

```bash
pnpm install
cp .env.example .env    # completar los valores
pnpm db:migrate
pnpm db:seed            # productos de ejemplo
pnpm dev
```

## Scripts

| Script | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` / `pnpm start` | Build y servidor de producción |
| `pnpm typecheck` | Revisión de tipos |
| `pnpm lint` | ESLint |
| `pnpm test` | Pruebas con Vitest |
| `pnpm db:generate` | Genera una migración a partir del esquema |
| `pnpm db:migrate` | Aplica las migraciones |
| `pnpm db:seed` | Inserta datos de ejemplo |

## Estructura

```
src/app/            rutas (sitio público, panel, API)
src/lib/db/         esquema y conexión a la base de datos
src/lib/data/       consultas
src/lib/actions/    acciones del servidor
src/lib/contracts.ts tipos compartidos
drizzle/            migraciones
scripts/            migración y datos de ejemplo
```
