#!/bin/sh
set -e

# On Railway, DATABASE_URL and UPLOAD_DIR point at the persistent volume (e.g. /data),
# so articles and uploaded images survive redeploys.
if [ -n "$UPLOAD_DIR" ]; then
  mkdir -p "$UPLOAD_DIR"
fi
case "$DATABASE_URL" in
  file:/*) mkdir -p "$(dirname "${DATABASE_URL#file:}")" ;;
esac

echo "==> Preparing database schema..."
npx prisma db push --skip-generate

echo "==> Checking seed data..."
node scripts/seed-runner.js

echo "==> Applying account passwords from environment (if set)..."
node scripts/set-passwords.js

echo "==> Launching Disability Digest on port ${PORT:-3000}..."
exec "$@"
