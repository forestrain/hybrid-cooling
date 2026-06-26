#!/usr/bin/env bash
# Launch the FastAPI backend (REST + WebSocket sim loop).
set -e
cd "$(dirname "$0")/.."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
