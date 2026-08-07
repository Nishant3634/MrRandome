import { useState } from 'react'
import useLibrary from '../library/useLibrary'
import { GENRES, genreLabel, genreTint } from '../genresData'
import Icon from '../components/GenreIcon.jsx'

function localDateString(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`
}

function formatDateHeader(dateStr) {
  const today = localDateString(new Date())
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (dateStr === today) return 'Today'
  if (dateStr === yesterday) return 'Yesterday'
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function HistoryPage({ onOpenTopic }) {
  const { history, loading, removeEntry, toggleFavorite, isFavorite } = useLibrary()
  const [genre, setGenre] = useState('all')
  const [query, setQuery] = useState('')
  const [removingIds, setRemovingIds] = useState({})

  const q = query.trim().toLowerCase()
  const filtered = history.filter((entry) => {
    if (genre !== 'all' && entry.genre !== genre) return false
    if (q && !entry.title.toLowerCase().includes(q)) return false
    return true
  })

  const groups = []
  for (const entry of filtered) {
    const last = groups[groups.length - 1]
    if (last && last.date === entry.date) last.entries.push(entry)
    else groups.push({ date: entry.date, entries: [entry] })
  }

  const handleDelete = (id) => {
    setRemovingIds((s) => ({ ...s, [id]: true }))
    window.setTimeout(() => {
      removeEntry(id)
      setRemovingIds((s) => {
        const next = { ...s }
        delete next[id]
        return next
      })
    }, 320)
  }

  if (loading) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <span className="text-sm text-charcoal-400 dark:text-charcoal-500">Loading history…</span>
      </section>
    )
  }

  if (history.length === 0) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-charcoal-200 text-3xl text-charcoal-600 dark:bg-charcoal-800 dark:text-charcoal-300">
          ✎
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
            No topics explored yet
          </h1>
          <p className="mt-2 text-sm text-charcoal-600 dark:text-charcoal-400">
            Draw your first topic and it will show up here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenTopic()}
          className="rounded-full bg-jade-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-jade-600/25 transition hover:-translate-y-0.5 hover:bg-jade-700 dark:bg-jade-400 dark:text-charcoal-950 dark:hover:bg-jade-300"
        >
          Explore topics
        </button>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
          History
        </h1>
        <p className="text-sm text-charcoal-500 dark:text-charcoal-400">
          {history.length} topic{history.length === 1 ? '' : 's'} explored
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1">
          {GENRES.map((g) => {
            const isActive = g.id === genre
            let pillClass =
              'flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors '
            if (isActive) {
              pillClass +=
                'border-jade-600 bg-jade-600 text-white dark:border-jade-400 dark:bg-jade-400 dark:text-charcoal-950'
            } else {
              pillClass +=
                'border-charcoal-200 bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200 hover:text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-charcoal-300 dark:hover:bg-charcoal-700 dark:hover:text-charcoal-50'
            }
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGenre(g.id)}
                aria-pressed={isActive}
                className={pillClass}
              >
                <Icon id={g.id} className="h-4 w-4 shrink-0" />
                {g.label}
              </button>
            )
          })}
        </div>

        <div className="relative shrink-0">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics"
            aria-label="Search topics"
            className="w-44 rounded-lg border border-charcoal-200 bg-charcoal-50 py-2 pl-9 pr-8 text-sm text-charcoal-800 placeholder:text-charcoal-400 focus:border-charcoal-400 focus:outline-none focus:ring-2 focus:ring-charcoal-300 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-charcoal-100 dark:placeholder:text-charcoal-500 dark:focus:border-charcoal-500 dark:focus:ring-charcoal-700"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-charcoal-400 hover:bg-charcoal-200 hover:text-charcoal-700 dark:hover:bg-charcoal-700 dark:hover:text-charcoal-100"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-3 w-3"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col">
        {groups.map((group, i) => (
          <div key={group.date}>
            <h3
              className={`px-1 pb-2 text-xs font-semibold uppercase tracking-wider text-charcoal-400 dark:text-charcoal-500 ${
                i === 0 ? 'pt-0' : 'pt-5'
              }`}
            >
              {formatDateHeader(group.date)}
            </h3>
            <ul className="overflow-hidden rounded-xl border border-charcoal-200/70 bg-white/50 divide-y divide-charcoal-200/70 dark:border-charcoal-800 dark:bg-charcoal-900/50 dark:divide-charcoal-800">
              {group.entries.map((entry) => {
                const fav = isFavorite(entry.title)
                const removing = Boolean(removingIds[entry.id])
                return (
                  <li
                    key={entry.id}
                    className={`transition-opacity duration-300 ${
                      removing ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ${
                        removing ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <div className="flex items-center gap-3 px-4 py-3">
                          <button
                            type="button"
                            onClick={() => onOpenTopic(entry.title)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <span className="line-clamp-2 block text-sm font-medium leading-snug text-charcoal-800 hover:text-charcoal-950 dark:text-charcoal-200 dark:hover:text-charcoal-50">
                              {entry.title}
                            </span>
                            {entry.feeling && (
                              <span className="mt-0.5 block truncate text-xs italic text-ember-600 dark:text-ember-300">
                                “{entry.feeling}”
                              </span>
                            )}
                          </button>
                          <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-charcoal-100 px-2.5 py-1 text-xs font-medium text-charcoal-600 sm:inline-flex dark:bg-charcoal-800 dark:text-charcoal-300">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ background: genreTint(entry.genre) }}
                            />
                            {genreLabel(entry.genre)}
                          </span>
                          <time className="shrink-0 text-xs tabular-nums text-charcoal-400 dark:text-charcoal-500">
                            {entry.time}
                          </time>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(entry)}
                            aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
                            aria-pressed={fav}
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                              fav
                                ? 'text-ember-500 hover:bg-charcoal-100 dark:text-ember-400 dark:hover:bg-charcoal-800'
                                : 'text-charcoal-300 hover:bg-charcoal-100 hover:text-charcoal-600 dark:text-charcoal-600 dark:hover:bg-charcoal-800 dark:hover:text-charcoal-300'
                            }`}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="h-4 w-4"
                              fill={fav ? 'currentColor' : 'none'}
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(entry.id)}
                            aria-label="Delete entry"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-charcoal-300 transition-colors hover:bg-charcoal-100 hover:text-charcoal-600 dark:text-charcoal-600 dark:hover:bg-charcoal-800 dark:hover:text-charcoal-300"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              className="h-4 w-4"
                              aria-hidden="true"
                            >
                              <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
        {groups.length === 0 && (
          <p className="mt-10 text-center text-sm text-charcoal-500 dark:text-charcoal-400">
            No topics match your search.
          </p>
        )}
      </div>
    </section>
  )
}

export default HistoryPage
