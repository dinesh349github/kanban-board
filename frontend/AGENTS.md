# Frontend Agent Notes

## Current frontend state

- The frontend is a Next.js app in `frontend/` using React 19 and Next 16.
- It is a client-side demo only. A backend does not yet exist for persistent data, authentication, or AI.
- The app currently renders a single Kanban board at `/`.

## Key files

- `frontend/src/app/page.tsx`
  - Renders `KanbanBoard` as the homepage.

- `frontend/src/components/KanbanBoard.tsx`
  - Implements board state and board behavior.
  - Uses `@dnd-kit/core` for drag-and-drop.
  - Supports renaming columns, adding cards, deleting cards, and moving cards between columns.
  - Keeps all state in React local state.

- `frontend/src/components/KanbanColumn.tsx`
  - Renders a kanban column with card list, rename input, and add-card form.

- `frontend/src/components/KanbanCard.tsx`
  - Renders a card with title, details, and delete action.

- `frontend/src/components/KanbanCardPreview.tsx`
  - Renders the drag overlay preview for cards.

- `frontend/src/components/NewCardForm.tsx`
  - Simple form component for title/details and submit handling.

- `frontend/src/lib/kanban.ts`
  - Defines board and card types.
  - Provides initial sample data and utility functions like `moveCard`.

- `frontend/src/lib/kanban.test.ts`
  - Tests the `moveCard` logic.

- `frontend/tests/kanban.spec.ts`
  - Playwright end-to-end test covering board load, add card, and drag/drop.

## What is missing

- Backend integration for saved boards and user sessions.
- Fake sign-in flow.
- Docker packaging.
- AI sidebar and OpenRouter integration.

## Current test setup

- Unit tests: `npm run test:unit` using Vitest.
- End-to-end tests: `npm run test:e2e` using Playwright.

## Notes for next work

- Keep the existing UI and board behavior.
- Add backend API routes for persistence and auth.
- Serve the built frontend static assets from the backend.
- Add an AI chat sidebar once the backend is in place.
