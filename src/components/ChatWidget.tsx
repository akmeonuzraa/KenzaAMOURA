import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useI18n } from "../lib/i18n";
import { cn } from "../lib/utils";
import { AlertIcon, CloseIcon, SendIcon, SparklesIcon } from "./Icons";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
}

const MAX_INPUT = 600;
/** Only the most recent turns are sent to the model to keep prompts small. */
const HISTORY_LIMIT = 8;

function Bubble({ message, youLabel, assistantLabel }: { message: ChatMessage; youLabel: string; assistantLabel: string }) {
  const isUser = message.role === "user";
  return (
    <div
      className={cn(
        "max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed",
        isUser
          ? "ml-auto rounded-br-md bg-accent-strong text-white"
          : "mr-auto rounded-bl-md border border-line bg-panel-2 text-ink-soft",
        !isUser && message.error && "!border-danger/40 text-danger",
      )}
    >
      {!isUser && message.error ? (
        <AlertIcon aria-hidden="true" className="mb-1 h-4 w-4" />
      ) : null}
      <span className="sr-only">{isUser ? youLabel : assistantLabel}: </span>
      {message.content}
    </div>
  );
}

function TypingBubble({ label }: { label: string }) {
  return (
    <div className="mr-auto flex max-w-[80%] items-center gap-2 rounded-2xl rounded-bl-md border border-line bg-panel-2 px-3.5 py-3 text-ink-soft">
      <span className="sr-only" role="status">
        {label}
      </span>
      <span aria-hidden="true" className="flex items-center gap-1">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.25s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.12s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" />
      </span>
    </div>
  );
}

/**
 * Floating "Ask my AI" assistant.
 * Talks to the serverless function at /api/chat -- the LLM API key never
 * reaches the browser. The system prompt and facts live server-side.
 */
export default function ChatWidget() {
  const { t } = useI18n();
  const reduce = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const closeChat = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => launcherRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  const openChat = () => {
    setOpen(true);
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120);
  };

  // Escape closes the panel from anywhere (the widget is non-modal, so a
  // document listener is more reliable than relying on focus staying inside).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeChat();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeChat]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !open) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, loading, open, reduce]);

  // Auto-grow the textarea up to ~4 lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input, open]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, MAX_INPUT);
      if (!text || loading) return;

      const userMessage: ChatMessage = { role: "user", content: text };
      const nextHistory = [...messages, userMessage];
      setMessages(nextHistory);
      setInput("");
      setLoading(true);

      const pushError = (code?: string) => {
        const copy =
          code === "not_configured"
            ? t.chat.errors.notConfigured
            : code === "rate_limited"
              ? t.chat.errors.rate
              : t.chat.errors.generic;
        setMessages((previous) => [...previous, { role: "assistant", content: copy, error: true }]);
      };

      try {
        const payload = {
          messages: nextHistory
            .filter((message) => !message.error)
            .slice(-HISTORY_LIMIT)
            .map(({ role, content }) => ({ role, content })),
        };

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        let body: { ok?: boolean; reply?: string; error?: string } = {};
        try {
          body = (await response.json()) as { ok?: boolean; reply?: string; error?: string };
        } catch {
          /* Non-JSON response (e.g. static hosting without functions). */
        }

        const reply = typeof body.reply === "string" ? body.reply.trim() : "";
        if (response.ok && body.ok && reply) {
          setMessages((previous) => [...previous, { role: "assistant", content: reply }]);
        } else {
          pushError(body.error);
        }
      } catch {
        pushError();
      } finally {
        setLoading(false);
        window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
      }
    },
    [loading, messages, t.chat.errors],
  );

  const submit = () => {
    if (!input.trim()) {
      inputRef.current?.focus();
      return;
    }
    void send(input);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <>
      {/* Launcher */}
      <AnimatePresence>
        {!open ? (
          <motion.button
            ref={launcherRef}
            key="launcher"
            type="button"
            onClick={openChat}
            aria-expanded={false}
            aria-controls="chat-panel"
            aria-haspopup="dialog"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="group fixed bottom-5 right-4 z-40 inline-flex items-center gap-2.5 rounded-full bg-accent-strong py-3.5 pl-4 pr-5 text-sm font-semibold text-white shadow-[0_18px_45px_-12px_rgba(224,33,138,0.85)] transition-[filter,transform] hover:brightness-110 active:scale-[0.98] sm:bottom-6 sm:right-6"
          >
            <span className="relative flex h-6 w-6 items-center justify-center">
              <SparklesIcon className="h-5 w-5" />
              <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-300 ring-2 ring-accent-strong" />
            </span>
            {t.chat.launcher}
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {open ? (
          <motion.section
            key="panel"
            id="chat-panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby="chat-title"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong fixed bottom-4 right-4 z-40 flex h-[min(600px,calc(100dvh-2rem))] w-[calc(100vw-2rem)] max-w-[400px] origin-bottom-right flex-col overflow-hidden rounded-3xl shadow-[var(--shadow)] sm:bottom-6 sm:right-6"
          >
            {/* Header */}
            <header className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-2 font-mono text-[11px] font-bold text-white">
                KA
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg)] bg-emerald-400"
                />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="chat-title" className="truncate text-sm font-semibold tracking-[-0.01em] text-ink">
                  {t.chat.title}
                </h2>
                <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{t.chat.subtitle}</p>
              </div>
              <button type="button" onClick={closeChat} aria-label={t.chat.close} className="icon-btn">
                <CloseIcon className="h-4 w-4" />
              </button>
            </header>

            {/* Conversation */}
            <div
              ref={scrollRef}
              role="log"
              aria-live="polite"
              aria-label={t.chat.logLabel}
              className="thin-scroll flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              <Bubble message={{ role: "assistant", content: t.chat.greeting }} youLabel={t.chat.you} assistantLabel={t.chat.assistant} />
              {messages.map((message, index) => (
                <Bubble
                  key={`${message.role}-${index}`}
                  message={message}
                  youLabel={t.chat.you}
                  assistantLabel={t.chat.assistant}
                />
              ))}
              {loading ? <TypingBubble label={t.chat.thinking} /> : null}
            </div>

            {/* Suggestions (before the first question) */}
            {messages.length === 0 && !loading ? (
              <div className="flex flex-wrap gap-2 px-4 pb-3">
                {t.chat.suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void send(suggestion)}
                    className="rounded-full border border-line bg-panel px-3 py-1.5 text-left text-[11.5px] leading-snug text-ink-soft transition-colors hover:border-accent hover:text-accent-ink"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            ) : null}

            {/* Composer */}
            <form onSubmit={onSubmit} className="border-t border-line bg-panel p-3">
              <div className="flex items-end gap-2">
                <label htmlFor="chat-input" className="sr-only">
                  {t.chat.inputLabel}
                </label>
                <textarea
                  ref={inputRef}
                  id="chat-input"
                  name="message"
                  rows={1}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={onInputKeyDown}
                  placeholder={t.chat.input}
                  maxLength={MAX_INPUT}
                  disabled={loading}
                  className="field max-h-28 min-h-[2.75rem] flex-1 resize-none !rounded-2xl !py-3 text-sm disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label={t.chat.send}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-strong text-white transition-[filter,opacity] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <SendIcon className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-center font-mono text-[9.5px] leading-relaxed text-muted">{t.chat.disclaimer}</p>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  );
}
