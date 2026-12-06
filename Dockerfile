FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app

FROM base AS dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS production-dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile

FROM base AS build
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_WOMPI_PUBLIC_KEY
ARG NEXT_PUBLIC_WHATSAPP_NUMBER
ARG NEXT_PUBLIC_FACEBOOK_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_WOMPI_PUBLIC_KEY=$NEXT_PUBLIC_WOMPI_PUBLIC_KEY
ENV NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER
ENV NEXT_PUBLIC_FACEBOOK_URL=$NEXT_PUBLIC_FACEBOOK_URL
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_DIST_DIR=.next
RUN DATABASE_PATH=/app/data/build.db node scripts/migrate.mts
RUN DATABASE_PATH=/app/data/build.db \
    BETTER_AUTH_URL="$NEXT_PUBLIC_SITE_URL" \
    BETTER_AUTH_SECRET="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')" \
    pnpm build

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
ENV DATABASE_PATH=/data/vitalbacter.db
ENV UPLOADS_DIR=/data/uploads
RUN groupadd --system --gid 1001 app && useradd --system --uid 1001 --gid app app \
    && mkdir -p /data/uploads && chown -R app:app /data
COPY --from=production-dependencies --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
COPY --from=build --chown=app:app /app/drizzle ./drizzle
COPY --from=build --chown=app:app /app/scripts ./scripts
COPY --from=build --chown=app:app /app/src/lib/db/schema.ts /app/src/lib/db/auth-schema.ts ./src/lib/db/
COPY --from=build --chown=app:app /app/src/lib/domain/environment.ts ./src/lib/domain/
COPY --from=build --chown=app:app /app/src/lib/domain/backups.ts ./src/lib/domain/
COPY --from=build --chown=app:app /app/src/lib/db/write-lock.ts ./src/lib/db/
COPY --from=build --chown=app:app /app/src/lib/db/seed.ts ./src/lib/db/
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/vitalbacter-entrypoint
RUN sed -i 's/\r$//' /usr/local/bin/vitalbacter-entrypoint
USER app
EXPOSE 3000
ENTRYPOINT ["vitalbacter-entrypoint"]
CMD ["node", "server.js"]
