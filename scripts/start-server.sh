#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."

if ! docker info > /dev/null 2>&1; then
  echo "Docker daemon is not running or docker is unavailable. Start Docker Desktop and retry." >&2
  exit 1
fi

docker build -t pm-backend .
docker rm -f pm-backend 2>/dev/null || true
docker run -d --name pm-backend --env-file .env -p 8000:8000 pm-backend
echo "Backend container started at http://localhost:8000"
