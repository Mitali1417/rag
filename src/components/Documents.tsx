import { useEffect, useState, type ChangeEvent } from 'react'
import { listDocuments, uploadDocument, type Doc } from '../api'

export function Documents() {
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
    <section className="h-fit rounded-xl bg-card p-5 sm:p-6">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">Knowledge base</p>
          <h2 className="mt-1 font-display text-2xl tracking-tight">Your documents</h2>
        </div>
        <span className="rounded-full bg-page px-3 py-1 text-xs font-medium text-muted">
          {docs.length} {docs.length === 1 ? 'file' : 'files'}
        </span>
      </header>

      <label className="block cursor-pointer rounded-lg border border-dashed border-line bg-page p-5 text-center text-sm text-body focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
        <input type="file" accept=".md,.txt" multiple onChange={onFiles} className="sr-only" />
        <span className="mb-2 inline-flex size-9 items-center justify-center rounded-full bg-card text-primary" aria-hidden="true">
          ↑
        </span>
        <span className="block font-medium text-ink">Add documents</span>
        <span className="mt-1 block text-xs text-muted">Choose .md or .txt files</span>
      </label>
      {status && (
        <p role={status.error ? 'alert' : 'status'} className={`mt-3 text-sm ${status.error ? 'text-error' : 'text-muted'}`}>
          {status.message}
        </p>
      )}

      {docs.length === 0 ? (
        <p className="mt-5 border-t border-line-soft pt-4 text-sm text-muted">Your uploaded files will appear here.</p>
      ) : (
        <ul className="mt-5 divide-y divide-line-soft">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 truncate text-sm font-medium text-ink">{d.title}</span>
              <span className="shrink-0 text-xs text-muted">
                {d.chunks} {d.chunks === 1 ? 'chunk' : 'chunks'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
