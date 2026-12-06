#!/bin/sh
set -eu
umask 027
mkdir -p "$(dirname "$DATABASE_PATH")" "$UPLOADS_DIR"
node scripts/migrate.mts
exec "$@"
