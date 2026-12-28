#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/mitra-ai"
cd "${APP_DIR}"

echo "[1/5] Pulling latest code..."
git pull --ff-only

echo "[2/5] Installing production dependencies..."
npm ci --omit=dev

echo "[3/5] Generating Prisma client & applying SQLite schema..."
npx prisma generate
npx prisma db push

# Note: For 1 GB Lightsail, prefer building locally/CI and syncing `.next`
# If building on-server, constrain Node heap with 2 GB swap enabled:
if [ "${BUILD_ON_SERVER:-0}" = "1" ]; then
  echo "[4/5] Building Next.js with constrained heap..."
  NODE_OPTIONS="--max-old-space-size=768" npm run build
else
  echo "[4/5] Using pre-built .next bundle (CI/local build mode)."
fi

echo "[5/5] Reloading PM2..."
pm2 startOrReload ecosystem.config.cjs --update-env
pm2 save
echo "[DEPLOY COMPLETE]"
