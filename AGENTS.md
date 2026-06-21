# The Project Management MVP web app

## Business Requirements

This project is building a Project Management App. Key features:
- A user can sign in
- When signed in, the user sees a Kanban board representing their project
- The Kanban board has fixed columns that can be renamed
- The cards on the Kanban board can be moved with drag and drop, and edited
- There is an AI chat feature in a sidebar; the AI is able to create / edit / move one or more cards

## Current progress

- Frontend and backend are now integrated.
- Login works with hardcoded credentials `user` / `password`.
- Authenticated users can load and save the board via backend APIs.
- AI chat is available in a sidebar and sends board-aware prompts to OpenRouter.
- Session state is currently stored in memory, not persisted to SQLite.
- Docker packaging remains to be finalized.

## Limitations for the MVP

- Authentication uses a hardcoded user and password only.
- There is only one board per signed-in user.
- State is stored in backend process memory, not persisted across restarts.
- The app is intended to run locally.

## Technical Decisions

- NextJS frontend
- Python FastAPI backend, including serving the static NextJS site at `/`
- OpenRouter for the AI calls with `openai/gpt-oss-120b`
- SQLite persistence planned, but current implementation uses in-memory session storage

## Starting Point

A working MVP of the frontend has been built and is already in frontend. Backend integration with auth and chat is now implemented.

## Color Scheme

- Accent Yellow: `#ecad0a` - accent lines, highlights
- Blue Primary: `#209dd7` - links, key sections
- Purple Secondary: `#753991` - submit buttons, important actions
- Dark Navy: `#032147` - main headings
- Gray Text: `#888888` - supporting text, labels

## Coding standards

1. Use latest versions of libraries and idiomatic approaches as of today
2. Keep it simple - NEVER over-engineer, ALWAYS simplify, NO unnecessary defensive programming. No extra features - focus on simplicity.
3. Be concise. Keep README minimal. IMPORTANT: no emojis ever
4. When hitting issues, always identify root cause before trying a fix. Do not guess. Prove with evidence, then fix the root cause.

## Working documentation

All documents for planning and executing this project will be in the docs/ directory.
Please review the docs/PLAN.md document before proceeding.