"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  AlertTriangle,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  LifeBuoy,
} from "lucide-react";
import { useApp } from "@/components/AppProviders";

interface Citation {
  title: string;
  sourcePath: string;
  category: string;
}

interface ChatMsg {
  id?: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  escalated?: boolean;
  feedback?: "UP" | "DOWN";
  ticketCreated?: string;
}

const INITIAL_PROMPTS = [
  "How do I serve Chaitri Gulab with milk or water?",
  "Does it contain added sugar?",
  "What is the shelf life and storage advice?",
  "How can a hotel request a tasting kit?",
];

/** Safe inline bold formatter (**text**) without dangerouslySetInnerHTML */
function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function AssistantWidget() {
  const { chatOpen, setChatOpen, user, showToast } = useApp();
  const prefersReducedMotion = useReducedMotion();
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
  const [ticketEmail, setTicketEmail] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user?.email && !ticketEmail) setTicketEmail(user.email);
  }, [user, ticketEmail]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && chatOpen) setChatOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chatOpen, setChatOpen]);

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
        messageId?: string;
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
            id: data.messageId,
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

  async function sendFeedback(idx: number, messageId: string | undefined, value: "UP" | "DOWN") {
    setMessages((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, feedback: value } : m))
    );
    if (!messageId) return;
    await fetch("/api/assistant/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId, feedback: value }),
    }).catch(() => null);
  }

  async function escalateTicket(idx: number, msgContent: string) {
    const emailToUse = ticketEmail.trim() || user?.email;
    if (!emailToUse) {
      showToast("Enter your email below the escalated message to create a ticket.");
      return;
    }
    const res = await fetch("/api/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: emailToUse,
        subject: "Assistant Safety / Support Escalation",
        message: `Escalated from assistant response: ${msgContent.slice(0, 600)}`,
        source: "ASSISTANT_ESCALATION",
        priority: "HIGH",
      }),
    });
    const d = (await res.json()) as { referenceCode?: string; error?: string };
    if (res.ok && d.referenceCode) {
      setMessages((prev) =>
        prev.map((m, i) => (i === idx ? { ...m, ticketCreated: d.referenceCode } : m))
      );
      showToast(`Ticket ${d.referenceCode} created.`);
    } else {
      showToast(d.error ?? "Could not create support ticket.");
    }
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setChatOpen(!chatOpen)}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full border border-[#e3c389]/60 bg-gradient-to-r from-[#c99d58] to-[#b1823e] px-5 py-3.5 text-xs font-bold tracking-wider text-[#241510] uppercase shadow-xl cursor-pointer"
        aria-label="Open RANAJI product assistant"
      >
        <Sparkles className="h-4 w-4" />
        <span>Ask RANAJI</span>
      </motion.button>

      <AnimatePresence>
        {chatOpen && (
          <motion.div
            role="dialog"
            aria-label="RANAJI Product Assistant"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-4 bottom-20 z-50 flex h-[520px] max-h-[78vh] w-[min(380px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-sm border border-[var(--line)] bg-[var(--bg-surface)] shadow-2xl"
          >
          <div className="band-hero flex items-start justify-between border-b border-[var(--line-dark)] px-5 py-4">
            <div>
              <div className="flex items-center gap-1.5 font-semibold text-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#d5ab66]" />
                RANAJI Product Assistant
              </div>
              <p className="mt-0.5 text-[11px] text-[#d9c1b0]">
                Grounded in approved facts · Esc to close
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
                className={`max-w-[93%] rounded-sm px-3.5 py-2.5 ${
                  m.role === "user"
                    ? "ml-auto bg-[#a8244b] text-[#fbf8f2]"
                    : "border border-[var(--line)] bg-[var(--bg-cream)] text-[var(--ink-primary)]"
                }`}
              >
                {m.escalated && (
                  <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-[#9c2b3b] uppercase">
                    <AlertTriangle className="h-3 w-3" /> Escalated to human support
                  </div>
                )}
                <p className="whitespace-pre-line">{renderFormattedText(m.content)}</p>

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

                {m.escalated && !m.ticketCreated && (
                  <div className="mt-2.5 border-t border-[var(--line)] pt-2">
                    <div className="flex gap-1.5">
                      <input
                        type="email"
                        value={ticketEmail}
                        onChange={(e) => setTicketEmail(e.target.value)}
                        placeholder="Your email for ticket"
                        className="min-w-0 flex-1 rounded-xs border border-[var(--line)] bg-[var(--bg-surface)] px-2 py-1 text-[10px]"
                      />
                      <button
                        type="button"
                        onClick={() => void escalateTicket(i, m.content)}
                        className="inline-flex items-center gap-1 rounded-xs bg-[#a8244b] px-2.5 py-1 text-[10px] font-semibold text-white cursor-pointer"
                      >
                        <LifeBuoy className="h-3 w-3" /> Ticket
                      </button>
                    </div>
                  </div>
                )}

                {m.ticketCreated && (
                  <p className="mt-2 text-[10px] font-semibold text-[#2f683a]">
                    Support ticket created: {m.ticketCreated}
                  </p>
                )}

                {m.role === "assistant" && m.id && (
                  <div className="mt-2 flex items-center justify-end gap-1.5 text-[var(--ink-secondary)]">
                    <button
                      type="button"
                      onClick={() => void sendFeedback(i, m.id, "UP")}
                      aria-label="Helpful answer"
                      className={`rounded p-1 hover:bg-[var(--bg-surface)] cursor-pointer ${
                        m.feedback === "UP" ? "text-[#2f683a]" : ""
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void sendFeedback(i, m.id, "DOWN")}
                      aria-label="Unhelpful answer"
                      className={`rounded p-1 hover:bg-[var(--bg-surface)] cursor-pointer ${
                        m.feedback === "DOWN" ? "text-[#9c2b3b]" : ""
                      }`}
                    >
                      <ThumbsDown className="h-3 w-3" />
                    </button>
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
              className="flex items-center justify-center rounded-sm bg-[#a8244b] px-3.5 text-white hover:bg-[#c2315b] disabled:opacity-50 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
