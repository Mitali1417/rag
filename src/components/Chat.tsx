import { useState, type FormEvent } from 'react'
import { askQuestion, type ChatReply } from '../api'

type Message = { role: 'user'; text: string } | { role: 'bot'; reply: ChatReply } | { role: 'error'; text: string }

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(e: FormEvent) {
    e.preventDefault()
    const q = question.trim()
    if (!q || busy) return
    setQuestion('')
    setMessages((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    try {
      const reply = await askQuestion(q)
      setMessages((m) => [...m, { role: 'bot', reply }])
    } catch (err) {
      setMessages((m) => [...m, { role: 'error', text: err instanceof Error ? err.message : String(err) }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-dark p-4 text-on-dark sm:gap-5 sm:p-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-on-dark-soft">Research assistant</p>
          <h2 className="mt-1 font-display text-2xl tracking-tight text-on-dark">Ask your documents</h2>
        </div>
        <span className="flex shrink-0 items-center gap-2 rounded-full bg-dark-elevated px-3 py-1.5 text-xs text-on-dark-soft">
          <span className="size-1.5 rounded-full bg-accent-teal" aria-hidden="true" />
          Ready
        </span>
      </header>

      <div className="flex min-h-[22rem] max-h-[60vh] flex-col gap-3 overflow-y-auto rounded-lg bg-dark-soft p-4 sm:min-h-[26rem] sm:p-5">
        {messages.length === 0 && (
          <div className="my-auto max-w-sm">
            <h3 className="font-display text-2xl tracking-tight text-on-dark">Start with a question.</h3>
            <p className="mt-2 text-sm text-on-dark-soft">
              Ask about a policy, process, or detail in the documents you’ve added.
            </p>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === 'bot' ? (
            <Answer key={i} reply={m.reply} />
          ) : m.role === 'user' ? (
            <p key={i} className="max-w-[90%] self-end rounded-xl bg-dark-elevated px-4 py-2.5 text-on-dark">
              {m.text}
            </p>
          ) : (
            <p key={i} role="alert" className="text-sm text-error">
              {m.text}
            </p>
          ),
        )}
        {busy && <p aria-live="polite" className="text-sm text-on-dark-soft">Thinking…</p>}
      </div>

      <form
        className="flex items-center gap-2 rounded-xl border border-dark-line bg-dark-elevated p-1.5 focus-within:ring-2 focus-within:ring-primary/25"
        onSubmit={send}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          aria-label="Ask a question about your documents"
          placeholder="Ask a question about your documents…"
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-on-dark placeholder:text-on-dark-soft focus:outline-none focus:ring-0"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-10 shrink-0 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary active:bg-primary-active disabled:bg-primary-disabled disabled:text-muted"
        >
          Send
        </button>
      </form>
    </section>
  )
}

// Turns "[1]" markers in the answer into chips; clicking one shows that source.
function Answer({ reply }: { reply: ChatReply }) {
  const [open, setOpen] = useState<number | null>(null)
  const parts = reply.answer.split(/(\[\d+\])/)
  const source = open === null ? null : reply.sources[open - 1]

  return (
    <div className="max-w-[90%] self-start rounded-xl border border-dark-line bg-dark-elevated px-4 py-3 text-on-dark">
      <p>
        {parts.map((part, i) => {
          const n = part.match(/^\[(\d+)\]$/)?.[1]
          if (!n || !reply.sources[Number(n) - 1]) return part
          const active = open === Number(n)
          return (
            <button
              key={i}
              onClick={() => setOpen(active ? null : Number(n))}
              className={`mx-0.5 rounded-full px-2 text-xs ${active ? 'bg-primary text-on-primary' : 'bg-dark text-on-dark-soft'}`}
            >
              {n}
            </button>
          )
        })}
      </p>
      {source && (
        <blockquote className="mt-3 border-l-2 border-primary pl-3 text-sm">
          <strong className="text-on-dark">
            [{open}] {source.title}
          </strong>
          <p className="mt-1 whitespace-pre-wrap text-on-dark-soft">{source.content}</p>
        </blockquote>
      )}
    </div>
  )
}
