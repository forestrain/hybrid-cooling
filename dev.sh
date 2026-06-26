#!/usr/bin/env bash
# Convenience launcher: starts the FastAPI backend and the Vite dev server together.
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

cleanup() { kill 0 2>/dev/null; }
trap cleanup EXIT INT TERM

( cd "$ROOT/backend" && . .venv/bin/activate && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload ) &
( cd "$ROOT/frontend" && npm run dev ) &
wait
