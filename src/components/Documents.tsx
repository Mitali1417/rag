import { useEffect, useState, type ChangeEvent, type RefObject } from 'react'
import { listDocuments, uploadDocument, type Doc } from '../api'

export function Documents({
  inputRef,
  onClose,
}: {
  inputRef: RefObject<HTMLInputElement | null>
  onClose?: () => void
}) {
  const [docs, setDocs] = useState<Doc[]>([])
  const [status, setStatus] = useState<{ message: string; error: boolean } | null>(null)

  async function refresh() {
    setDocs(await listDocuments())
  }

  useEffect(() => {
    refresh()
  }, [])

  async function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    try {
      // one at a time, so we stay inside Gemini's free-tier rate limits
      for (const [i, file] of files.entries()) {
        setStatus({ message: `Uploading ${i + 1} of ${files.length}: ${file.name}…`, error: false })
        await uploadDocument(file)
        await refresh()
      }
      setStatus(null)
    } catch (err) {
      setStatus({ message: err instanceof Error ? err.message : String(err), error: true })
    }
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-soft p-5 sm:p-6">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Library</p>
          <h2 className="mt-1 font-display text-2xl tracking-tight">Your documents</h2>
        </div>
        <span className="rounded-full bg-card px-2.5 py-1 text-xs font-medium text-muted">
          {docs.length} {docs.length === 1 ? 'file' : 'files'}
        </span>
      </header>

      <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary active:bg-primary-active">
        <input ref={inputRef} type="file" accept=".md,.txt" multiple onChange={onFiles} className="sr-only" />
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v5h14v-5" />
        </svg>
        Add documents
      </label>
      {status && (
        <p role={status.error ? 'alert' : 'status'} className={`mt-3 text-sm ${status.error ? 'text-error' : 'text-muted'}`}>
          {status.message}
        </p>
      )}

      <div className="mb-2 mt-7 flex items-center justify-between">
        <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-muted">Uploaded Files</h3>
        <span className="text-xs text-muted">{docs.length}</span>
      </div>
      {docs.length === 0 ? (
        <p className="border-t border-line-soft py-4 text-sm leading-relaxed text-muted">
          Files you add will be ready to reference in your conversations.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-line-soft overflow-y-auto overscroll-contain border-t border-line-soft">
          {docs.map((d) => (
            <li key={d.id} className="flex items-start gap-3 py-3">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mt-0.5 size-4 shrink-0 text-muted">
                <path d="M6 3.75h7l5 5v11.5H6z" />
                <path d="M13 3.75v5h5M9 13h6m-6 3h6" />
              </svg>
              <div className="min-w-0 flex-1">
                <span className="block truncate text-sm text-ink" title={d.title}>{d.title}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {d.chunks} {d.chunks === 1 ? 'chunk' : 'chunks'}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto border-t border-line-soft pt-4">
        <p className="text-xs leading-relaxed text-muted">Markdown and plain text files are supported.</p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="mt-4 min-h-10 w-full rounded-lg border border-line bg-page px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
          >
            Back to chat
          </button>
        )}
      </div>
    </section>
  )
}
