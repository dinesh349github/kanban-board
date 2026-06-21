# Build the frontend statically, then package the backend with the exported output.
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY backend/pyproject.toml ./backend/pyproject.toml
RUN python -m pip install --upgrade pip && \
    python -m pip install --no-cache-dir uv && \
    uv pip install --system backend/
COPY backend/main.py ./backend/main.py
COPY --from=frontend-builder /app/frontend/out ./frontend/out
EXPOSE 8000
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
