import { useRef, useState } from 'react'
import { Documents } from './components/Documents'
import { Chat } from './components/Chat'
import { ThemeSwitcher } from './components/ThemeSwitcher'

export default function App() {
  const [libraryOpen, setLibraryOpen] = useState(false)
  const uploadInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-page text-body">
      <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-line bg-page px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={libraryOpen ? 'Return to chat' : 'Open document library'}
            aria-expanded={libraryOpen}
            onClick={() => setLibraryOpen((open) => !open)}
            className="flex size-9 items-center justify-center rounded-lg border border-line text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
          >
            {libraryOpen ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-5">
                <path d="m15 18-6-6 6-6" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-5">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
          <span className="font-display text-2xl tracking-tight text-ink">&pound; Ask</span>
          <span className="hidden text-sm text-muted sm:inline">Document assistant</span>
        </div>
        <ThemeSwitcher />
      </header>

      <main className="grid min-h-0 flex-1 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className={`${libraryOpen ? 'flex' : 'hidden'} min-h-0 flex-col border-r border-line lg:flex`}>
          <Documents inputRef={uploadInputRef} onClose={() => setLibraryOpen(false)} />
        </aside>
        <section className={`${libraryOpen ? 'hidden' : 'flex'} min-h-0 flex-col lg:flex`}>
          <Chat
            onUploadClick={() => {
              setLibraryOpen(true)
              uploadInputRef.current?.click()
            }}
          />
        </section>
      </main>
    </div>
  )
}
