import { Documents } from './components/Documents'
import { Chat } from './components/Chat'

export default function App() {
  return (
    <div className="min-h-screen bg-page text-body">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <span className="font-display text-2xl tracking-tight text-ink">
            RAG
          </span>
          <span className="rounded-full border border-line bg-page px-3 py-1 text-xs font-medium text-muted">
            Document workspace
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 sm:pt-14">
        <div className="mb-8 max-w-2xl sm:mb-10">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-muted">Your knowledge, at hand</p>
          <h1 className="text-4xl leading-tight tracking-tight sm:text-5xl">Find answers in your documents.</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Add your reference files, then ask a question. Answers include links to their source material.
          </p>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.7fr)]">
          <Documents />
          <Chat />
        </div>
      </main>
    </div>
  )
}
