# Backend Agent Notes

## Current backend state

- `backend/main.py` is implemented with FastAPI.
- The backend serves auth, board retrieval/update, and AI chat routes.
- Session state is stored in memory, not yet persisted to SQLite.
- AI chat uses OpenRouter and the `openai/gpt-oss-120b` model.

## Planned backend responsibilities

- Serve the built frontend static files from `/`.
- Provide FastAPI routes for authentication, board retrieval, board updates, and AI chat.
- Persist user sessions, board data, and chat history in SQLite.
- Use OpenRouter for AI calls.
- Add unit tests for API routes, persistence, and AI integration.

## Next sprint

- Finalize Docker packaging and `scripts/` run helpers.
- Implement SQLite persistence for users, boards, and chat history.
- Add backend tests for auth, board persistence, and AI chat.
- Add integration tests for login, board fetch/save, and chat flows.
