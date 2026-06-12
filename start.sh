#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
  echo "[model-forge] Installing dependencies..."
  npm install --silent
fi

exec npm run dev
