# Project Plan

## Current state

- Frontend and backend are integrated.
- `frontend/src/app/page.tsx` supports login/logout, board loading, board save, and AI chat.
- `backend/main.py` provides FastAPI routes for auth, board retrieval/update, and AI chat.
- Login is hardcoded to `user` / `password`.
- Session state is currently stored in memory instead of SQLite.
- AI chat calls OpenRouter with `openai/gpt-oss-120b`.
- Docker packaging and database persistence still require finalization.

## Part 1: Confirm the plan and document current work

- [x] Document current frontend architecture.
- [x] Document current backend status.
- [x] Confirm the plan with the user.

Success criteria

- Existing state is documented clearly.
- User has approved the plan.

## Part 2: Backend scaffolding and auth

- [x] Add a minimal FastAPI backend in `backend/`.
- [ ] Finish Docker packaging and container run scripts.
- [x] Add a health route and a static frontend mount.
- [x] Verify that `GET /health` succeeds.

Success criteria

- `backend/main.py` starts a FastAPI app.
- `GET /health` returns OK.
- Static frontend asset serving is wired.

## Part 3: Frontend static site integration

- [x] Build the frontend and serve it from the backend.
- [x] Confirm the Kanban demo loads at `/` when authenticated.
- [x] Preserve existing UI behavior and styling.

Success criteria

- Browser requests to `/` return the built frontend.
- Board UI works after sign in.

## Part 4: Login and session flow

- [x] Add a login screen for unauthenticated users.
- [x] Use fixed credentials: `user` / `password`.
- [x] Add logout support.
- [ ] Persist session state across server restarts.

Success criteria

- Unauthenticated users cannot access the board.
- Login and logout work reliably.

## Part 5: Persistence and database modeling

- [ ] Design a SQLite schema for users, boards, columns, cards, and chat history.
- [ ] Store the Kanban board as JSON.
- [ ] Document the schema in `docs/`.
- [ ] Ensure the database is created automatically if missing.

Success criteria

- Schema is documented.
- Backend persists state in SQLite instead of memory.

## Part 6: API routes and backend tests

- [x] Add auth endpoints for login and session validation.
- [x] Add routes to read and update the authenticated user's board.
- [ ] Add backend unit tests for routes and persistence.

Success criteria

- Backend can return and update board data for a user.
- Tests verify API behavior.

## Part 7: Frontend/backend integration

- [x] Replace local-only board state with API-backed fetches.
- [x] Send card operations and board updates to the backend.
- [ ] Ensure changes persist across refresh and server restart.
- [ ] Add integration tests for full frontend/backend flow.

Success criteria

- Board state persists through the backend.
- Frontend uses backend endpoints.

## Part 8: AI chat integration

- [x] Add OpenRouter integration in the backend.
- [x] Add a backend route for AI chat.
- [ ] Add tests for AI connectivity.

Success criteria

- Backend calls OpenRouter successfully.
- Chat responses return valid assistant text.

## Part 9: AI board-aware assistance

- [x] Send the serialized board and user prompt to the AI.
- [ ] Parse structured responses with optional board updates.
- [ ] Apply valid board updates on the backend.
- [ ] Add tests for structured output handling.

Success criteria

- AI can respond based on the current board.
- Backend can apply board updates from AI safely.

## Part 10: AI chat sidebar

- [x] Add a UI sidebar for AI chat.
- [x] Show chat history and allow user prompts.
- [ ] Refresh the board when AI suggests updates.
- [ ] Add UI tests for chat and board refresh.

Success criteria

- Users can chat with AI.
- The board interface remains responsive.

## Next sprint

- Finalize Docker packaging and `scripts/` start/run helpers.
- Implement SQLite persistence for users, boards, and chat history.
- Add backend tests for auth, board persistence, and AI chat.
- Add integration tests that cover login, board fetch/save, and chat.
 - Add an `AI_FALLBACK` environment flag to the backend to control whether a canned AI reply
	 is returned when the external AI service is unreachable (useful for local demos).
 - Add an `AI_MOCK` environment flag to the backend to return structured mock suggestions
   (e.g., `suggested_updates`) for frontend integration testing.

- Use Vitest for frontend unit tests.
- Use Playwright for end-to-end tests.
- Use pytest for backend tests once FastAPI is added.
