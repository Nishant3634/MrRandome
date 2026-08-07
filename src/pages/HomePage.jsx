import { useEffect, useMemo, useRef, useState } from 'react'
import { GENRES, GENRE_TINTS, withAlpha } from '../genresData'
import Icon from '../components/GenreIcon.jsx'
import CompletionBar from '../components/CompletionBar.jsx'
import useLibrary from '../library/useLibrary'
import useTopics from '../topics/useTopics'

const REEL_DELAYS = [60, 70, 80, 90, 110, 130, 160, 200, 260, 340]
const LAST_STEP = REEL_DELAYS.length - 1

const DOTS = [
  { left: '8%', top: '22%', delay: '0s' },
  { left: '91%', top: '16%', delay: '1.3s' },
  { left: '13%', top: '72%', delay: '2.6s' },
  { left: '87%', top: '66%', delay: '0.8s' },
  { left: '4%', top: '46%', delay: '3.1s' },
  { left: '95%', top: '42%', delay: '1.9s' },
  { left: '22%', top: '88%', delay: '4s' },
  { left: '78%', top: '8%', delay: '2.2s' },
]

const QUOTES = [
  'Somewhere, something incredible is waiting to be known. — Carl Sagan',
  'The important thing is not to stop questioning. — Albert Einstein',
  'Curiosity is the engine of achievement. — Ken Robinson',
  "The good thing about science is that it's true whether or not you believe in it. — Neil deGrasse Tyson",
  'To know that we know what we know, and that we do not know what we do not know, that is true knowledge. — Thoreau',
]

function getPool(topics, id) {
  if (id === 'all') return Object.values(topics).flat()
  return topics[id] ?? []
}

function getGenreFor(topics, topic) {
  for (const [id, list] of Object.entries(topics)) {
    if (list.includes(topic)) return GENRES.find((g) => g.id === id) ?? null
  }
  return null
}

function nowStamp() {
  const d = new Date()
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(
    2,
    '0',
  )}`
  return { date, time }
}

function Burst() {
  const particles = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.5
        const dist = 90 + Math.random() * 80
        return {
          tx: Math.round(Math.cos(angle) * dist),
          ty: Math.round(Math.sin(angle) * dist),
          delay: Math.round(Math.random() * 70),
          size: Math.random() > 0.5 ? 5 : 8,
        }
      }),
    [],
  )

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-visible">
      <div className="burst-glow" />
      {particles.map((p, i) => (
        <span
          key={i}
          className="burst-particle"
          style={{
            '--s': `${p.size}px`,
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
            animationDelay: `${p.delay}ms`,
          }}
        />
      ))}
    </div>
  )
}

function HomePage({ pendingTopic, onConsumedTopic }) {
  const { addEntry } = useLibrary()
  const { topics, loading: topicsLoading } = useTopics()
  const [active, setActive] = useState('all')
  const [query, setQuery] = useState('')
  const [display, setDisplay] = useState('')
  const [isSpinning, setIsSpinning] = useState(false)
  const [settled, setSettled] = useState(false)
  const [spinStep, setSpinStep] = useState(-1)
  const [burstKey, setBurstKey] = useState(0)
  const [viewKey, setViewKey] = useState(0)
  const [recent, setRecent] = useState([])
  const [drawnToday, setDrawnToday] = useState(0)
  const [quoteIdx, setQuoteIdx] = useState(0)

  const lastTopicRef = useRef(null)
  const timeoutsRef = useRef([])
  const pillRefs = useRef({})

  const q = query.trim().toLowerCase()
  const matches = q ? GENRES.filter((g) => g.label.toLowerCase().includes(q)) : GENRES

  useEffect(() => {
    const timeouts = timeoutsRef.current
    return () => {
      timeouts.forEach((id) => clearTimeout(id))
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setQuoteIdx((i) => (i + 1) % QUOTES.length)
    }, 6000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!q) return
    const hit = GENRES.filter((g) => g.label.toLowerCase().includes(q))
    if (hit.length === 1) setActive(hit[0].id)
    const first = hit[0]
    if (first) {
      pillRefs.current[first.id]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      })
    }
  }, [q])

  useEffect(() => {
    if (!pendingTopic) return
    timeoutsRef.current.forEach((id) => clearTimeout(id))
    timeoutsRef.current = []
    setIsSpinning(false)
    setSettled(true)
    setSpinStep(-1)
    setDisplay(pendingTopic)
    setViewKey((k) => k + 1)
    onConsumedTopic?.()
  }, [pendingTopic, onConsumedTopic])

  const startReel = (pool, final) => {
    const ids = []
    const reel = []
    for (let i = 0; i < LAST_STEP; i += 1) {
      reel.push(pool[Math.floor(Math.random() * pool.length)])
    }
    reel.push(final)

    setIsSpinning(true)
    setSettled(false)
    setSpinStep(0)

    let cumulative = 0
    reel.forEach((title, i) => {
      ids.push(
        setTimeout(() => {
          setDisplay(title)
          setSpinStep(i)
        }, cumulative),
      )
      cumulative += REEL_DELAYS[i]
    })

    const total = cumulative
    const { date, time } = nowStamp()
    const genre = getGenreFor(topics, final)?.id ?? 'all'
    ids.push(
      setTimeout(() => {
        setIsSpinning(false)
        setSettled(true)
        setSpinStep(-1)
        setViewKey((k) => k + 1)
        setBurstKey((k) => k + 1)
        setDrawnToday((n) => n + 1)
        setRecent((r) => [final, ...r.filter((t) => t !== final)].slice(0, 3))
        addEntry({ title: final, genre, date, time })
      }, total),
    )

    timeoutsRef.current.push(...ids)
  }

  const handleRandomize = () => {
    if (isSpinning) return
    const pool = getPool(topics, active)
    if (!pool.length) return
    let candidates = pool
    if (pool.length > 1 && lastTopicRef.current) {
      const withoutLast = pool.filter((t) => t !== lastTopicRef.current)
      if (withoutLast.length) candidates = withoutLast
    }
    const final = candidates[Math.floor(Math.random() * candidates.length)]
    lastTopicRef.current = final
    startReel(pool, final)
  }

  const showRecent = (title) => {
    if (isSpinning) return
    setDisplay(title)
    setSettled(true)
    setSpinStep(-1)
    setViewKey((k) => k + 1)
  }

  const showPlaceholder = display === ''
  const genreOf = settled ? getGenreFor(topics, display) : null
  const artGenre = settled && genreOf ? genreOf.id : null
  const flickering = isSpinning && spinStep < LAST_STEP
  const tint = GENRE_TINTS[active] ?? GENRE_TINTS.all
  const hasTopics = getPool(topics, active).length > 0

  if (topicsLoading) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <span className="text-sm text-charcoal-500">Loading topics…</span>
      </section>
    )
  }

  return (
    <div className="relative flex flex-1 flex-col">
      <section className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col overflow-hidden px-6 py-6">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="orb orb-a"
          style={{
            background: `radial-gradient(circle at 35% 35%, ${withAlpha(tint, 0.18)}, transparent 70%)`,
          }}
        />
        <div
          className="orb orb-b"
          style={{
            background:
              'radial-gradient(circle at 65% 65%, rgba(194, 168, 128, 0.16), transparent 70%)',
          }}
        />
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            stroke="var(--accent)"
            className="h-[30rem] w-[30rem] animate-spin-slow"
          >
            <circle cx="100" cy="100" r="98" strokeOpacity="0.1" />
            <circle cx="100" cy="100" r="72" strokeOpacity="0.07" />
            <circle cx="100" cy="100" r="46" strokeOpacity="0.06" />
            <circle cx="100" cy="100" r="20" strokeOpacity="0.05" />
            <path d="M100 0v200M0 100h200" strokeOpacity="0.05" />
          </svg>
        </div>
        {DOTS.map((d) => (
          <span
            key={`${d.left}-${d.top}`}
            className="dot"
            style={{ left: d.left, top: d.top, animationDelay: d.delay }}
          />
        ))}
        <div className="absolute -bottom-10 -left-6 hidden select-none font-display text-[9rem] font-bold uppercase leading-none text-charcoal-950/5 lg:block">
          RANDOM
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1">
            {GENRES.map((genre) => {
              const isActivePill = genre.id === active
              const isMatch = matches.some((m) => m.id === genre.id)
              let pillClass =
                'flex shrink-0 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-medium transition-colors '
              if (isActivePill) {
                pillClass += 'border-charcoal-950 bg-jade-500 text-white'
              } else if (isMatch) {
                pillClass +=
                  'border-charcoal-950 bg-charcoal-50 text-charcoal-800 hover:bg-charcoal-100'
              } else {
                pillClass += 'border-charcoal-950/20 bg-charcoal-50 text-charcoal-400 opacity-40'
              }
              return (
                <button
                  key={genre.id}
                  type="button"
                  ref={(el) => {
                    pillRefs.current[genre.id] = el
                  }}
                  onClick={() => {
                    setActive(genre.id)
                    setQuery('')
                  }}
                  disabled={!isMatch}
                  aria-pressed={isActivePill}
                  className={pillClass}
                >
                  <Icon id={genre.id} className="h-4 w-4 shrink-0" />
                  {genre.label}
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
              placeholder="Search genres"
              aria-label="Search genres"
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

        <div className="grid flex-1 grid-cols-1 items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)_14rem] lg:items-center">
          <aside className="rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-4">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-charcoal-500">
              Today
            </p>
            <div className="mt-3 flex items-end gap-2">
              <span className="font-display text-3xl font-bold tracking-tight text-charcoal-950">
                {drawnToday}
              </span>
              <span className="pb-1 text-sm text-charcoal-600">
                topics drawn
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t-2 border-charcoal-950/80 pt-3">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 shrink-0 text-jade-600"
                aria-hidden="true"
              >
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
              </svg>
              <span className="font-display text-lg font-bold text-charcoal-950">
                0
              </span>
              <span className="text-sm text-charcoal-600">
                day streak
              </span>
            </div>
          </aside>

          <div className="flex flex-col items-center gap-8">
            <div className="w-full max-w-2xl">
              <div className="relative">
                {settled && <Burst key={burstKey} />}
                <div
                  aria-hidden
                  className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-jade-500"
                />
                <div
                  key={viewKey}
                  className={`relative rounded-2xl border-2 border-charcoal-950 bg-charcoal-50 p-10 shadow-[5px_5px_0_0_rgba(23,19,16,1)] ${
                    settled ? 'animate-settle-bounce' : ''
                  }`}
                >
                  {artGenre && (
                    <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-charcoal-950 opacity-[0.06]">
                      <Icon id={artGenre} className="h-44 w-44" />
                    </div>
                  )}
                  <div className="relative z-10 flex min-h-[13rem] items-center justify-center text-center">
                    {showPlaceholder ? (
                      <div className="flex flex-col items-center gap-5">
                        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-charcoal-950 bg-jade-500 text-3xl font-bold text-white">
                          ✎
                        </span>
                        <div>
                          <h2 className="text-3xl uppercase tracking-wide text-charcoal-950">
                            Ready when you are
                          </h2>
                          <p className="mt-2 text-sm text-charcoal-600">
                            {hasTopics
                              ? 'Pick a genre above, then hit Get Inspired to draw a topic worth drawing.'
                              : 'No topics yet — add some to this genre in topics.js to start drawing.'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`flex flex-col items-center gap-3 ${
                          flickering ? 'animate-reel-flicker' : ''
                        }`}
                        style={
                          flickering ? { animationDuration: `${90 + spinStep * 28}ms` } : undefined
                        }
                      >
                        {settled && genreOf && (
                          <span className="rounded-full border-2 border-charcoal-950 bg-charcoal-100 px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-charcoal-700">
                            {genreOf.label}
                          </span>
                        )}
                        <h2 className="max-w-lg break-words text-4xl uppercase leading-[0.95] tracking-tight text-charcoal-950 md:text-5xl">
                          {display}
                        </h2>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRandomize}
              disabled={isSpinning || !hasTopics}
              className="min-w-44 rounded-full border-2 border-charcoal-950 bg-jade-500 px-10 py-4 font-display text-lg font-bold uppercase tracking-wider text-white shadow-[4px_4px_0_0_rgba(23,19,16,1)] transition-all hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgba(23,19,16,1)] active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-[4px_4px_0_0_rgba(23,19,16,1)]"
            >
              {isSpinning ? 'Drawing…' : hasTopics ? 'Get Inspired' : 'No topics yet'}
            </button>
          </div>

          <aside className="rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-4">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-charcoal-500">
              Recently drawn
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              {recent.map((title) => (
                <li key={title}>
                  <button
                    type="button"
                    onClick={() => showRecent(title)}
                    disabled={isSpinning}
                    className="group flex w-full items-start gap-2 rounded-lg p-2 text-left transition-colors hover:bg-charcoal-200"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-jade-500" />
                    <span className="line-clamp-2 text-sm leading-snug text-charcoal-700 group-hover:text-charcoal-950">
                      {title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <footer className="flex justify-center pb-1">
          <p
            key={quoteIdx}
            className="animate-fade-in max-w-xl text-center text-xs italic leading-relaxed text-charcoal-500"
          >
            “{QUOTES[quoteIdx]}”
          </p>
        </footer>
      </div>
      </section>

      <CompletionBar title={settled ? display : ''} />
    </div>
  )
}

export default HomePage
