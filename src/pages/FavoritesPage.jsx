import { useState } from 'react'
import useLibrary from '../library/useLibrary'
import { GENRES, genreLabel } from '../genresData'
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
  const { favorites, toggleFavorite, loading } = useLibrary()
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

  if (loading) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <span className="text-sm text-charcoal-500">Loading favorites…</span>
      </section>
    )
  }

  if (favorites.length === 0) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-charcoal-950 bg-jade-500 text-jade-500">
          <HeartIcon className="h-7 w-7 text-white" />
        </span>
        <div>
          <h1 className="font-display text-3xl uppercase tracking-wide text-charcoal-950">
            No favorites yet
          </h1>
          <p className="mt-2 text-sm text-charcoal-600">
            Tap the heart on a topic in History and it will show up here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="rounded-full border-2 border-charcoal-950 bg-jade-500 px-6 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0_0_rgba(23,19,16,1)] transition-all hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgba(23,19,16,1)] active:translate-y-1 active:shadow-none"
        >
          Go to History
        </button>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-6 py-6">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="mb-4 inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-charcoal-500 transition-colors hover:text-jade-600"
      >
        <span aria-hidden="true">←</span> Back to Home
      </button>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-3xl uppercase tracking-wide text-charcoal-950">
          Favorites
        </h1>
        <p className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-600">
          {favorites.length} favorite{favorites.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1">
          {GENRES.map((g) => {
            const isActive = g.id === genre
            let pillClass =
              'flex shrink-0 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-medium transition-colors '
            if (isActive) {
              pillClass += 'border-charcoal-950 bg-jade-500 text-white'
            } else {
              pillClass +=
                'border-charcoal-950 bg-charcoal-50 text-charcoal-800 hover:bg-charcoal-100'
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
            className="w-44 rounded-lg border-2 border-charcoal-950 bg-charcoal-50 py-2 pl-9 pr-8 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:border-jade-500 focus:outline-none focus:ring-2 focus:ring-jade-500/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-charcoal-400 hover:bg-charcoal-200 hover:text-charcoal-700"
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
                <article className="group relative flex h-full flex-col rounded-2xl border-2 border-charcoal-950 bg-charcoal-50 p-4 shadow-[3px_3px_0_0_rgba(23,19,16,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_rgba(23,19,16,0.3)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex shrink-0 items-center rounded-full border-2 border-charcoal-950 bg-charcoal-100 px-2.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-charcoal-700">
                      {genreLabel(entry.genre)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUnfavorite(entry)}
                      aria-label={`Remove ${entry.title} from favorites`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-jade-500 transition-colors hover:bg-charcoal-100 hover:text-jade-600"
                    >
                      <HeartIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTopic(entry.title)}
                    className="mt-3 block min-w-0 flex-1 text-left"
                  >
                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-charcoal-900 transition-colors group-hover:text-jade-600">
                      {entry.title}
                    </span>
                  </button>

                  <time className="mt-3 border-t-2 border-charcoal-950/10 pt-3 text-xs tabular-nums text-charcoal-500">
                    Drawn {formatDrawnDate(entry.date)}
                  </time>
                </article>
              </div>
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-center font-display text-sm font-bold uppercase tracking-wider text-charcoal-500">
          No favorites match your search.
        </p>
      )}
    </section>
  )
}

export default FavoritesPage
