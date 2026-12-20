"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, X, Send, AlertTriangle, ExternalLink } from "lucide-react";
import { useApp } from "@/components/AppProviders";

interface Citation {
  title: string;
  sourcePath: string;
  category: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  escalated?: boolean;
}

const INITIAL_PROMPTS = [
  "How do I serve Chaitri Gulab with milk or water?",
  "Does it contain added sugar?",
  "What is the shelf life and storage advice?",
  "How can a hotel request a tasting kit?",
];

export function AssistantWidget() {
  const { chatOpen, setChatOpen } = useApp();
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Namaste! I answer strictly from RANAJI's approved product knowledge base. Ask about serving rituals, added sugar, shelf life, bottle tracing, hospitality samples, or your signed-in orders.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_PROMPTS);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatOpen]);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || sending) return;
    setMessages((prev) => [...prev, { role: "user", content: q }]);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/assistant/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      const data = (await res.json()) as {
        answer?: string;
        citations?: Citation[];
        escalated?: boolean;
        suggestedPrompts?: string[];
        error?: string;
      };
      if (res.ok && data.answer) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.answer!,
            citations: data.citations,
            escalated: data.escalated,
          },
        ]);
        if (data.suggestedPrompts?.length) setSuggestions(data.suggestedPrompts);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.error ?? "Sorry, I could not process that right now. Please try again.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Network issue reaching the assistant. Please try again shortly.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setChatOpen(!chatOpen)}
        className="fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full border border-[#e3c389]/60 bg-gradient-to-r from-[#c99d58] to-[#b1823e] px-5 py-3.5 text-xs font-bold tracking-wider text-[#241510] uppercase shadow-xl transition-transform hover:scale-105 cursor-pointer"
        aria-label="Open RANAJI product assistant"
      >
        <Sparkles className="h-4 w-4" />
        <span>Ask RANAJI</span>
      </button>

      {chatOpen && (
        <div
          role="dialog"
          aria-label="RANAJI Product Assistant"
          className="fixed right-4 bottom-20 z-50 flex h-[500px] max-h-[75vh] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-sm border border-[var(--line)] bg-[var(--bg-surface)] shadow-2xl"
        >
          <div className="flex items-start justify-between bg-[#32121d] px-5 py-4 text-[#f8eee3]">
            <div>
              <div className="flex items-center gap-1.5 font-semibold text-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#d5ab66]" />
                RANAJI Product Assistant
              </div>
              <p className="mt-0.5 text-[11px] text-[#d9c1b0]">
                Grounded in approved facts · No health claims
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="rounded-sm p-1 text-[#d9c1b0] hover:text-white cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-xs leading-relaxed">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[92%] rounded-sm px-3.5 py-2.5 ${
                  m.role === "user"
                    ? "ml-auto bg-[#541c2a] text-[#fbf8f2]"
                    : "border border-[var(--line)] bg-[var(--bg-cream)] text-[var(--ink-primary)]"
                }`}
              >
                {m.escalated && (
                  <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-[#9c2b3b] uppercase">
                    <AlertTriangle className="h-3 w-3" /> Escalated to human support
                  </div>
                )}
                <p className="whitespace-pre-line">{m.content}</p>
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 border-t border-[var(--line)] pt-2">
                    {m.citations.map((c, idx) => (
                      <Link
                        key={idx}
                        href={c.sourcePath}
                        onClick={() => setChatOpen(false)}
                        className="inline-flex items-center gap-1 rounded-xs bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--wine)] hover:underline"
                      >
                        {c.title}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="w-24 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
                Checking KB…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--line)] bg-[var(--bg-page)] px-3 py-2">
            {suggestions.slice(0, 3).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void ask(prompt)}
                className="shrink-0 rounded-full border border-[var(--line)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] text-[var(--ink-secondary)] hover:border-[var(--gold)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(input);
            }}
            className="flex gap-2 border-t border-[var(--line)] bg-[var(--bg-surface)] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about serving, sugar, batches…"
              className="min-w-0 flex-1 rounded-sm border border-[var(--line)] bg-[var(--bg-page)] px-3 py-2 text-xs focus:border-[var(--gold)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex items-center justify-center rounded-sm bg-[#541c2a] px-3.5 text-white hover:bg-[#6d2436] disabled:opacity-50 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
