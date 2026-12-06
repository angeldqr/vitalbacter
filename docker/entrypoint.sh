#!/bin/sh
set -eu
umask 027
node scripts/validate-env.mts
mkdir -p "$(dirname "$DATABASE_PATH")" "$UPLOADS_DIR"
node scripts/migrate.mts
exec "$@"
