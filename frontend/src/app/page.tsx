"use client";

import { FormEvent, useEffect, useState } from "react";
import { KanbanBoard } from "@/components/KanbanBoard";
import { ChatSidebar } from "@/components/ChatSidebar";
import { applySuggestedUpdates, initialData, type BoardData } from "@/lib/kanban";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [user, setUser] = useState<string | null>(null);
  const [board, setBoard] = useState<BoardData | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [loginState, setLoginState] = useState({
    username: "user",
    password: "password",
  });
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const authResponse = await fetch("/api/auth");
        if (!authResponse.ok) {
          throw new Error("Not authenticated");
        }

        const data = await authResponse.json();
        setUser(data.username);
        await loadBoard();
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadAuth();
  }, []);

  const loadBoard = async () => {
    const response = await fetch("/api/board");
    if (response.ok) {
      const data = await response.json();
      setBoard(data);
    } else {
      setBoard(initialData);
    }
  };

  const saveBoard = async (updatedBoard: BoardData) => {
    setBoard(updatedBoard);
    await fetch("/api/board", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedBoard),
    });
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");

    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginState),
    });

    if (!response.ok) {
      setLoginError("Invalid username or password.");
      return;
    }

    const data = await response.json();
    setUser(data.username);
    await loadBoard();
  };

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    setUser(null);
    setBoard(null);
    setMessages([]);
  };

  const handleChat = async (message: string) => {
    const userMessage: ChatMessage = { role: "user", content: message };
    setMessages((current) => [...current, userMessage]);
    setChatLoading(true);

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    setChatLoading(false);

    if (!response.ok) {
      const errorText = await response.text();
      setMessages((current) => [
        ...current,
        { role: "assistant", content: "Sorry, I could not reach the AI service." },
      ]);
      return;
    }

    const data = await response.json();
    setMessages((current) => [...current, { role: "assistant", content: data.reply }]);

    if (data.suggested_updates && Array.isArray(data.suggested_updates) && board) {
      const updatedBoard = applySuggestedUpdates(board, data.suggested_updates);
      setBoard(updatedBoard);
      await saveBoard(updatedBoard);

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: `Applied ${data.suggested_updates.length} suggested update(s) to the board.`,
        },
      ]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--surface)] px-6 py-12 text-center text-[var(--navy-dark)]">
        <p className="text-xl font-semibold">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-6 py-12">
        <div className="w-full max-w-md rounded-[32px] border border-[var(--stroke)] bg-white p-10 shadow-[var(--shadow)]">
          <h1 className="text-3xl font-semibold text-[var(--navy-dark)]">Sign in</h1>
          <p className="mt-3 text-sm text-[var(--gray-text)]">Use user / password to sign in.</p>
          <form className="mt-8 flex flex-col gap-4" onSubmit={handleLogin}>
            <label className="block text-sm font-semibold text-[var(--navy-dark)]">
              Username
              <input
                value={loginState.username}
                onChange={(event) =>
                  setLoginState((prev) => ({ ...prev, username: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] px-4 py-3 outline-none"
                autoComplete="username"
              />
            </label>
            <label className="block text-sm font-semibold text-[var(--navy-dark)]">
              Password
              <input
                value={loginState.password}
                onChange={(event) =>
                  setLoginState((prev) => ({ ...prev, password: event.target.value }))
                }
                type="password"
                className="mt-2 w-full rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] px-4 py-3 outline-none"
                autoComplete="current-password"
              />
            </label>
            {loginError && (
              <div className="rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-700">
                {loginError}
              </div>
            )}
            <button
              type="submit"
              className="mt-4 rounded-2xl bg-[var(--primary-blue)] px-5 py-3 text-white shadow-[var(--shadow)]"
            >
              Sign in
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!board) {
    return (
      <div className="min-h-screen bg-[var(--surface)] px-6 py-12 text-center text-[var(--navy-dark)]">
        <p className="text-xl font-semibold">Loading board...</p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-[var(--surface)]">
      <main className="relative mx-auto flex min-h-screen max-w-[1500px] flex-col gap-6 px-6 pb-16 pt-10">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-[var(--stroke)] bg-white/90 p-6 shadow-[var(--shadow)] backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--gray-text)]">
              Single Board Kanban
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-[var(--navy-dark)]">
              Kanban Studio
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--gray-text)]">
              You are signed in as <strong>{user}</strong>. Drag cards, update the board, and ask the AI for help.
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] px-5 py-4 text-sm text-[var(--navy-dark)]">
            <span className="font-semibold uppercase tracking-[0.25em] text-[var(--gray-text)]">Ready</span>
            <button
              onClick={handleLogout}
              className="rounded-2xl bg-[var(--primary-blue)] px-4 py-2 text-white"
            >
              Log out
            </button>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[1.8fr_0.95fr]">
          <KanbanBoard board={board} onBoardChange={saveBoard} />
          <ChatSidebar messages={messages} onSend={handleChat} loading={chatLoading} />
        </div>
      </main>
    </div>
  );
}
