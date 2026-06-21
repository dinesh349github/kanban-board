#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
if docker ps -q --filter "name=pm-backend" | grep -q .; then
  docker stop pm-backend
  docker rm pm-backend
  echo "Backend container stopped and removed."
else
  echo "No running backend container found."
fi
