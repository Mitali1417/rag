import { useState, type FormEvent } from "react";
import { askQuestion, type ChatReply } from "../api";

type Message =
  | { role: "user"; text: string }
  | { role: "bot"; reply: ChatReply }
  | { role: "error"; text: string };

export function Chat({ onUploadClick }: { onUploadClick: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    setQuestion("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setBusy(true);
    try {
      const reply = await askQuestion(q);
      setMessages((m) => [...m, { role: "bot", reply }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "error",
          text: err instanceof Error ? err.message : String(err),
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-page">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span
            className="flex size-7 items-center justify-center rounded-full bg-card text-sm text-primary"
            aria-hidden="true"
          >
            &pound;
          </span>
          <h2 className="text-sm font-medium text-ink">Conversation</h2>
        </div>
        <span className="text-xs text-muted">
          {messages.length > 0
            ? `${messages.filter((message) => message.role !== "error").length} messages`
            : "New conversation"}
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-8">
        <div
          aria-live="polite"
          className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-7 py-8 sm:py-12"
        >
          {messages.length === 0 && (
            <div className="my-auto w-full max-w-2xl py-10">
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-muted">
                &pound; Ask· Document assistant
              </p>
              <h3 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
                What would you like to know?
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                Ask a question about your files. I’ll look for the answer and
                point you to the relevant sources.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {[
                  "What is the travel policy?",
                  "How do I request time off?",
                  "Give outlines of procurement policy",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setQuestion(suggestion)}
                    className="rounded-full border border-line bg-page px-4 py-2 text-left text-sm text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-soft"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) =>
            m.role === "bot" ? (
              <Answer key={i} reply={m.reply} />
            ) : m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-card px-4 py-3 text-ink sm:max-w-[75%]">
                  {m.text}
                </p>
              </div>
            ) : (
              <p
                key={i}
                role="alert"
                className="rounded-lg border border-error/30 bg-error/5 px-4 py-3 text-sm text-error"
              >
                {m.text}
              </p>
            ),
          )}
          {busy && <p className="text-sm text-muted">Thinking…</p>}
        </div>
      </div>

      <footer className="shrink-0 px-4 pb-4 pt-3 sm:px-8 sm:pb-6">
        <form
          className="mx-auto flex w-full max-w-3xl items-center gap-2 rounded-2xl border border-line bg-card p-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
          onSubmit={send}
        >
          <button
            type="button"
            aria-label="Upload a document"
            title="Upload a document"
            onClick={onUploadClick}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-soft"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="size-5"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            aria-label="Ask a question about your documents"
            placeholder="Ask anything about your documents…"
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !question.trim()}
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-on-primary active:bg-primary-active disabled:bg-primary-disabled disabled:text-muted"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-4"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </form>
        <p className="mt-2 text-center text-xs text-muted">
          Answers are based on your uploaded documents.
        </p>
      </footer>
    </section>
  );
}

function Answer({ reply }: { reply: ChatReply }) {
  const [open, setOpen] = useState<number | null>(null);
  const parts = reply.answer.split(/(\[\d+\])/);
  const source = open === null ? null : reply.sources[open - 1];

  return (
    <article className="w-full max-w-2xl self-start text-body">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted">
        <span
          className="flex size-6 items-center justify-center rounded-full bg-card text-primary"
          aria-hidden="true"
        >
          &pound;
        </span>
        Assistant
      </div>
      <p className="whitespace-pre-wrap leading-7">
        {parts.map((part, i) => {
          const n = part.match(/^\[(\d+)\]$/)?.[1];
          if (!n || !reply.sources[Number(n) - 1]) return part;
          const active = open === Number(n);
          return (
            <button
              key={i}
              type="button"
              aria-label={`Show source ${n}: ${reply.sources[Number(n) - 1].title}`}
              aria-expanded={active}
              onClick={() => setOpen(active ? null : Number(n))}
              className={`mx-0.5 inline-flex size-5 items-center justify-center rounded-full align-middle text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${active ? "bg-primary text-on-primary" : "bg-card text-muted"}`}
            >
              {n}
            </button>
          );
        })}
      </p>
      {source && (
        <blockquote className="mt-4 rounded-r-lg border-l-2 border-primary bg-soft px-4 py-3 text-sm">
          <strong className="font-medium text-ink">
            [{open}] {source.title}
          </strong>
          <p className="mt-1 whitespace-pre-wrap leading-relaxed text-muted">
            {source.content}
          </p>
        </blockquote>
      )}
    </article>
  );
}
