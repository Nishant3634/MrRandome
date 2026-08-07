import { useState } from 'react'
import useLibrary from '../library/useLibrary'
import { GENRES, genreLabel, genreTint } from '../genresData'
import Icon from '../components/GenreIcon.jsx'

function formatDrawnDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function HeartIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z" />
    </svg>
  )
}

function FavoritesPage({ onOpenTopic, onNavigate }) {
  const { favorites, toggleFavorite } = useLibrary()
  const [genre, setGenre] = useState('all')
  const [query, setQuery] = useState('')
  const [removingIds, setRemovingIds] = useState({})

  const q = query.trim().toLowerCase()
  const filtered = favorites.filter((entry) => {
    if (genre !== 'all' && entry.genre !== genre) return false
    if (q && !entry.title.toLowerCase().includes(q)) return false
    return true
  })

  const handleUnfavorite = (entry) => {
    if (removingIds[entry.id]) return
    setRemovingIds((s) => ({ ...s, [entry.id]: true }))
    window.setTimeout(() => {
      toggleFavorite(entry)
      setRemovingIds((s) => {
        const next = { ...s }
        delete next[entry.id]
        return next
      })
    }, 300)
  }

  if (favorites.length === 0) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-charcoal-200 text-ember-500 dark:bg-charcoal-800 dark:text-ember-400">
          <HeartIcon className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
            No favorites yet
          </h1>
          <p className="mt-2 text-sm text-charcoal-600 dark:text-charcoal-400">
            Tap the heart on a topic in History and it will show up here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="rounded-full bg-jade-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-jade-600/25 transition hover:-translate-y-0.5 hover:bg-jade-700 dark:bg-jade-400 dark:text-charcoal-950 dark:hover:bg-jade-300"
        >
          Go to History
        </button>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
          Favorites
        </h1>
        <p className="text-sm text-charcoal-500 dark:text-charcoal-400">
          {favorites.length} favorite{favorites.length === 1 ? '' : 's'}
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
            placeholder="Search favorites"
            aria-label="Search favorites"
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

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((entry) => {
          const removing = Boolean(removingIds[entry.id])
          return (
            <div
              key={entry.id}
              className={`grid transition-[grid-template-rows] duration-300 ${
                removing ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
              }`}
            >
              <div
                className={`min-h-0 overflow-hidden transition-[opacity,transform] duration-300 ${
                  removing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
                }`}
              >
                <article className="group relative flex h-full flex-col rounded-2xl border border-charcoal-200 bg-white/70 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-charcoal-800 dark:bg-charcoal-900/70 dark:hover:shadow-lg">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-charcoal-100 px-2.5 py-1 text-xs font-medium text-charcoal-600 dark:bg-charcoal-800 dark:text-charcoal-300">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: genreTint(entry.genre) }}
                      />
                      {genreLabel(entry.genre)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUnfavorite(entry)}
                      aria-label={`Remove ${entry.title} from favorites`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ember-500 transition-colors hover:bg-charcoal-100 hover:text-ember-600 dark:text-ember-400 dark:hover:bg-charcoal-800 dark:hover:text-ember-300"
                    >
                      <HeartIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTopic(entry.title)}
                    className="mt-3 block min-w-0 flex-1 text-left"
                  >
                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-charcoal-900 transition-colors group-hover:text-charcoal-950 dark:text-charcoal-100 dark:group-hover:text-charcoal-50">
                      {entry.title}
                    </span>
                  </button>

                  <time className="mt-3 border-t border-charcoal-200/70 pt-3 text-xs tabular-nums text-charcoal-400 dark:border-charcoal-800 dark:text-charcoal-500">
                    Drawn {formatDrawnDate(entry.date)}
                  </time>
                </article>
              </div>
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-center text-sm text-charcoal-500 dark:text-charcoal-400">
          No favorites match your search.
        </p>
      )}
    </section>
  )
}

export default FavoritesPage
