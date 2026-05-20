#!/bin/sh
set -e

log() {
  echo "[$(date +'%Y-%m-%dT%H:%M:%S%z')] $*"
}

error_exit() {
  echo "[$(date +'%Y-%m-%dT%H:%M:%S%z')] ERROR: $*" >&2
  exit 1
}

if [ -z "$DATABASE_URL" ] && [ -n "$PGHOST" ] && [ -n "$PGUSER" ] && [ -n "$PGPASSWORD" ] && [ -n "$PGDATABASE" ]; then
  export DATABASE_URL="postgresql://${PGUSER}:${PGPASSWORD}@${PGHOST}:${PGPORT:-5432}/${PGDATABASE}?sslmode=require"
  log "DATABASE_URL not provided; constructed from platform PG env vars."
fi

if [ -z "$DATABASE_URL" ]; then
  error_exit "DATABASE_URL environment variable is not set. Cannot proceed."
fi

log "=== Running Prisma Migrations ==="

if npx prisma migrate deploy --schema=./prisma/schema.prisma; then
  log "✅ All migrations applied successfully"
  exit 0
else
  error_exit "Prisma migration failed. Check the error above for details."
fi
