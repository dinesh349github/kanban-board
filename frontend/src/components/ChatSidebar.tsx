"use client";

import { FormEvent, useState } from "react";
import Markdown from "react-markdown";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatSidebarProps = {
  messages: ChatMessage[];
  onSend: (message: string) => Promise<void>;
  loading: boolean;
};

export const ChatSidebar = ({ messages, onSend, loading }: ChatSidebarProps) => {
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!message.trim()) {
      return;
    }

    await onSend(message.trim());
    setMessage("");
  };

  return (
    <section className="rounded-[32px] border border-[var(--stroke)] bg-white p-6 shadow-[var(--shadow)]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--gray-text)]">
            AI Assistant
          </p>
          <h2 className="mt-2 text-xl font-semibold text-[var(--navy-dark)]">
            Ask the board
          </h2>
        </div>
      </div>
      <div className="mt-6 flex max-h-[560px] flex-col gap-4 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--stroke)] bg-[var(--surface)] p-6 text-sm text-[var(--gray-text)]">
            Ask the AI for next steps, status, or board suggestions.
          </div>
        ) : (
          messages.map((messageItem, index) => (
            <div
              key={`${messageItem.role}-${index}`}
              className={`rounded-3xl p-4 shadow-[var(--shadow)] ${
                messageItem.role === "user"
                  ? "bg-[var(--primary-blue)] text-white self-end"
                  : "bg-[var(--surface)] text-[var(--navy-dark)] self-start"
              }`}
            >
              <div className="text-xs uppercase tracking-[0.2em] text-[var(--gray-text)]">
                {messageItem.role === "user" ? "You" : "AI"}
              </div>
              <div className="mt-2 text-sm leading-6 prose prose-sm max-w-none">
                {messageItem.role === "assistant" ? (
                  <Markdown
                    components={{
                      p: ({ node, ...props }) => (
                        <p className="mb-2" {...props} />
                      ),
                      h2: ({ node, ...props }) => (
                        <h2 className="mt-3 mb-2 font-semibold text-[var(--navy-dark)]" {...props} />
                      ),
                      table: ({ node, ...props }) => (
                        <table className="my-2 border-collapse border border-[var(--stroke)]" {...props} />
                      ),
                      thead: ({ node, ...props }) => (
                        <thead className="bg-[var(--surface)]" {...props} />
                      ),
                      th: ({ node, ...props }) => (
                        <th className="border border-[var(--stroke)] px-3 py-2 text-left font-semibold" {...props} />
                      ),
                      td: ({ node, ...props }) => (
                        <td className="border border-[var(--stroke)] px-3 py-2" {...props} />
                      ),
                      ul: ({ node, ...props }) => (
                        <ul className="mb-2 ml-4 list-disc" {...props} />
                      ),
                      li: ({ node, ...props }) => (
                        <li className="mb-1" {...props} />
                      ),
                      strong: ({ node, ...props }) => (
                        <strong className="font-semibold text-[var(--navy-dark)]" {...props} />
                      ),
                    }}
                  >
                    {messageItem.content}
                  </Markdown>
                ) : (
                  <p className="whitespace-pre-wrap">{messageItem.content}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      <form className="mt-6 flex gap-3" onSubmit={handleSubmit}>
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ask about the board..."
          className="flex-1 rounded-2xl border border-[var(--stroke)] bg-[var(--surface)] px-4 py-3 outline-none"
        />
        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="rounded-2xl bg-[var(--primary-blue)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Send"}
        </button>
      </form>
    </section>
  );
};
