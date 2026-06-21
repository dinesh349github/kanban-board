# Project Management MVP

This repository contains a simple project management web app with a Kanban board, login flow, and AI chat integration.

## Local development

1. Build the frontend:

```bash
cd frontend
npm install
npm run build
```

2. Build and run the backend Docker image:

```bash
cd ..
docker build -t pm-backend .
docker run -d --name pm-backend -p 8000:8000 \
  -e OPENROUTER_API_KEY=your_key_here \
  -e AI_FALLBACK=true \
  -e AI_MOCK=false \
  pm-backend
```

3. Open the app in your browser:

```text
http://localhost:8000
```

## Login

Use the fixed credentials:

- Username: `user`
- Password: `password`

## Environment flags

- `OPENROUTER_API_KEY` - required for real AI chat calls.
- `AI_FALLBACK` - when `true`, the backend returns a canned assistant reply if the AI service is unreachable.
- `AI_MOCK` - when `true`, the backend returns structured mock suggestions in `suggested_updates` for frontend integration testing.

## Tests

### Frontend unit tests

```bash
cd frontend
npm run test:unit
```

### Backend mock-mode test

If Python is available locally:

```bash
cd backend
python -m pytest tests/test_chat_mock.py
```

If Python is not installed locally, run the test inside a container:

```bash
docker run --rm -v "${PWD}/backend:/app/backend" -w /app/backend python:3.12-slim bash -lc "python -m pip install pytest fastapi httpx && pytest tests/test_chat_mock.py"
```
