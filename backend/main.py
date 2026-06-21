from copy import deepcopy
import os
import secrets
from typing import Any, Dict, List, Optional

import httpx
from fastapi import Cookie, Depends, FastAPI, HTTPException, Response
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
AI_FALLBACK = os.getenv("AI_FALLBACK", "true").lower() == "true"
AI_MOCK = os.getenv("AI_MOCK", "false").lower() == "true"

app = FastAPI()

USER_CREDENTIALS = {"user": "password"}
SESSIONS: Dict[str, Dict[str, Any]] = {}

INITIAL_BOARD = {
    "columns": [
        {"id": "col-backlog", "title": "Backlog", "cardIds": ["card-1", "card-2"]},
        {"id": "col-discovery", "title": "Discovery", "cardIds": ["card-3"]},
        {"id": "col-progress", "title": "In Progress", "cardIds": ["card-4", "card-5"]},
        {"id": "col-review", "title": "Review", "cardIds": ["card-6"]},
        {"id": "col-done", "title": "Done", "cardIds": ["card-7", "card-8"]},
    ],
    "cards": {
        "card-1": {
            "id": "card-1",
            "title": "Align roadmap themes",
            "details": "Draft quarterly themes with impact statements and metrics.",
        },
        "card-2": {
            "id": "card-2",
            "title": "Gather customer signals",
            "details": "Review support tags, sales notes, and churn feedback.",
        },
        "card-3": {
            "id": "card-3",
            "title": "Prototype analytics view",
            "details": "Sketch initial dashboard layout and key drill-downs.",
        },
        "card-4": {
            "id": "card-4",
            "title": "Refine status language",
            "details": "Standardize column labels and tone across the board.",
        },
        "card-5": {
            "id": "card-5",
            "title": "Design card layout",
            "details": "Add hierarchy and spacing for scanning dense lists.",
        },
        "card-6": {
            "id": "card-6",
            "title": "QA micro-interactions",
            "details": "Verify hover, focus, and loading states.",
        },
        "card-7": {
            "id": "card-7",
            "title": "Ship marketing page",
            "details": "Final copy approved and asset pack delivered.",
        },
        "card-8": {
            "id": "card-8",
            "title": "Close onboarding sprint",
            "details": "Document release notes and share internally.",
        },
    },
}


class LoginRequest(BaseModel):
    username: str
    password: str


class ChatRequest(BaseModel):
    message: str


class ColumnData(BaseModel):
    id: str
    title: str
    cardIds: List[str]


class CardData(BaseModel):
    id: str
    title: str
    details: str


class BoardData(BaseModel):
    columns: List[ColumnData]
    cards: Dict[str, CardData]


def get_session(session_token: Optional[str] = Cookie(None)) -> Dict[str, Any]:
    if not session_token or session_token not in SESSIONS:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return SESSIONS[session_token]


def create_session(username: str) -> str:
    token = secrets.token_urlsafe(32)
    SESSIONS[token] = {
        "username": username,
        "board": deepcopy(INITIAL_BOARD),
        "history": []
    }
    return token


def board_to_text(board: Dict[str, Any]) -> str:
    lines = []
    for column in board["columns"]:
        lines.append(f"{column['title']}:" )
        for card_id in column["cardIds"]:
            card = board["cards"].get(card_id, {})
            lines.append(f"- {card.get('title', 'Unknown')}: {card.get('details', '')}")
    return "\n".join(lines)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/login")
def login(request: LoginRequest, response: Response):
    expected_password = USER_CREDENTIALS.get(request.username)
    if not expected_password or request.password != expected_password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    session_token = create_session(request.username)
    response = JSONResponse({"username": request.username})
    response.set_cookie(
        "session_token",
        session_token,
        httponly=True,
        samesite="lax",
        path="/",
    )
    return response


@app.post("/api/logout")
def logout(response: Response, session_token: Optional[str] = Cookie(None)):
    if session_token and session_token in SESSIONS:
        SESSIONS.pop(session_token, None)
    response = JSONResponse({"status": "ok"})
    response.delete_cookie("session_token", path="/")
    return response


@app.get("/api/auth")
def auth(session: Dict[str, Any] = Depends(get_session)):
    return {"username": session["username"]}


@app.get("/api/board")
def get_board(session: Dict[str, Any] = Depends(get_session)):
    return session["board"]


@app.post("/api/board")
def save_board(board: BoardData, session: Dict[str, Any] = Depends(get_session)):
    session["board"] = board.dict()
    return session["board"]


@app.post("/api/chat")
def chat(request: ChatRequest, session: Dict[str, Any] = Depends(get_session)):
    if not OPENROUTER_API_KEY:
        raise HTTPException(status_code=500, detail="OPENROUTER_API_KEY is not configured")

    board_text = board_to_text(session["board"])
    system_content = (
        "You are a helpful Kanban project assistant. Use the board state below to answer questions and suggest next steps. "
        "Reference the board columns and cards where possible. "
        "Format your responses clearly using markdown: use **bold** for emphasis, tables to organize card lists by column, "
        "and bullet points for clarity. Group cards by their current columns (Backlog, Discovery, In Progress, Review, Done)."
    )
    user_content = (
        f"Current Kanban board:\n{board_text}\n\nUser request: {request.message}"
    )

    payload = {
        "model": "openai/gpt-oss-120b",
        "messages": [
            {"role": "system", "content": system_content},
            {"role": "user", "content": user_content},
        ],
        "temperature": 0.3,
        "max_tokens": 400,
    }

    # If mock mode is enabled, return a structured suggested update for frontend testing
    if AI_MOCK:
        # Pick a backlog card to suggest moving, and create a sample new card suggestion
        backlog_column = next((c for c in session["board"]["columns"] if c["id"] == "col-backlog"), None)
        suggested_updates = []
        if backlog_column and len(backlog_column.get("cardIds", [])) > 0:
            card_to_move = backlog_column["cardIds"][0]
            suggested_updates.append({
                "op": "move",
                "cardId": card_to_move,
                "toColumnId": "col-progress",
                "position": 0,
            })
        # Suggest creating a follow-up card
        suggested_updates.append({
            "op": "create",
            "card": {
                "id": f"mock-{secrets.token_urlsafe(6)}",
                "title": "Investigate AI connectivity",
                "details": "Check DNS and API endpoint configuration for OpenRouter.",
            },
            "toColumnId": "col-backlog",
        })

        reply = (
            "Mock AI: I suggest moving one backlog item into 'In Progress' and creating a follow-up card to investigate the AI connectivity."
        )
        # Record history
        session["history"].append({"role": "user", "content": request.message})
        session["history"].append({"role": "assistant", "content": reply})
        return {"reply": reply, "suggested_updates": suggested_updates}

    try:
        with httpx.Client(timeout=60.0) as client:
            response = client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )

        if response.status_code != 200:
            try:
                err_body = response.text
            except Exception:
                err_body = "<unreadable>"
            print("OpenRouter response error:", response.status_code, err_body)
            raise RuntimeError("AI service returned non-200")

        result = response.json()
        reply = result["choices"][0]["message"]["content"]
    except Exception as exc:
        # Log the failure
        print("OpenRouter call failed:", exc)
        if AI_FALLBACK:
            # Fallback canned reply when the AI service is unreachable or errors
            reply = (
                "I couldn't reach the AI service just now. "
                "Here's a quick suggestion based on the board: prioritize items in 'Backlog' that have clear acceptance criteria, "
                "move blockers to 'Review', and consider breaking large cards into smaller tasks."
            )
        else:
            # Bubble up an HTTP error so the client sees the failure when fallback is disabled
            raise HTTPException(status_code=502, detail="AI service error")
    session["history"].append({"role": "user", "content": request.message})
    session["history"].append({"role": "assistant", "content": reply})

    return {"reply": reply}


if os.path.isdir("frontend/out"):
    app.mount("/", StaticFiles(directory="frontend/out", html=True), name="frontend")
