import { useEffect, useMemo, useRef, useState } from 'react'
import { GENRES, GENRE_TINTS, genreLabel, withAlpha } from '../genresData'
import Icon from '../components/GenreIcon.jsx'
import CompletionBar from '../components/CompletionBar.jsx'
import StreakPage from './StreakPage'
import { GenreDonutCard, ActivityLineCard } from './StatsPage'
import useLibrary from '../library/useLibrary'
import useTopics from '../topics/useTopics'
import useTilt from '../hooks/useTilt'

const REEL_DELAYS = [60, 70, 80, 90, 110, 130, 160, 200, 260, 340]
const LAST_STEP = REEL_DELAYS.length - 1

const DOTS = [
  { left: '6%', top: '18%', size: 3, o: 0.22, dur: 5.2, sm: false, delay: '0s' },
  { left: '90%', top: '12%', size: 5, o: 0.15, dur: 6.4, sm: true, delay: '1.3s' },
  { left: '12%', top: '70%', size: 2, o: 0.28, dur: 4.6, sm: false, delay: '2.6s' },
  { left: '86%', top: '62%', size: 6, o: 0.12, dur: 7.2, sm: true, delay: '0.8s' },
  { left: '3%', top: '44%', size: 3, o: 0.2, dur: 5.8, sm: false, delay: '3.1s' },
  { left: '95%', top: '38%', size: 4, o: 0.18, dur: 6.8, sm: true, delay: '1.9s' },
  { left: '20%', top: '86%', size: 3, o: 0.25, dur: 4.9, sm: false, delay: '4s' },
  { left: '76%', top: '6%', size: 2, o: 0.3, dur: 5.5, sm: true, delay: '2.2s' },
  { left: '30%', top: '12%', size: 4, o: 0.16, dur: 6.1, sm: false, delay: '1.1s' },
  { left: '63%', top: '28%', size: 2, o: 0.24, dur: 4.4, sm: true, delay: '2.9s' },
  { left: '16%', top: '52%', size: 5, o: 0.14, dur: 7.6, sm: false, delay: '0.5s' },
  { left: '69%', top: '78%', size: 3, o: 0.21, dur: 5.9, sm: true, delay: '3.4s' },
  { left: '42%', top: '90%', size: 2, o: 0.27, dur: 6.6, sm: false, delay: '1.6s' },
  { left: '82%', top: '26%', size: 5, o: 0.13, dur: 5.1, sm: true, delay: '2.4s' },
  { left: '28%', top: '36%', size: 3, o: 0.19, dur: 4.8, sm: false, delay: '4.2s' },
  { left: '55%', top: '58%', size: 4, o: 0.17, dur: 6.9, sm: true, delay: '0.3s' },
  { left: '8%', top: '8%', size: 2, o: 0.26, dur: 5.7, sm: true, delay: '2s' },
  { left: '72%', top: '88%', size: 4, o: 0.15, dur: 7.4, sm: true, delay: '1.5s' },
  { left: '37%', top: '72%', size: 2, o: 0.28, dur: 4.5, sm: true, delay: '3.7s' },
  { left: '48%', top: '14%', size: 3, o: 0.2, dur: 6.2, sm: true, delay: '0.9s' },
  { left: '24%', top: '28%', size: 2, o: 0.3, dur: 5.4, sm: true, delay: '2.8s' },
  { left: '58%', top: '82%', size: 5, o: 0.13, dur: 7.1, sm: true, delay: '1.2s' },
  { left: '88%', top: '76%', size: 2, o: 0.25, dur: 6.3, sm: true, delay: '3.9s' },
  { left: '34%', top: '46%', size: 4, o: 0.16, dur: 4.7, sm: true, delay: '0.6s' },
  { left: '66%', top: '46%', size: 2, o: 0.27, dur: 5.9, sm: true, delay: '2.1s' },
  { left: '10%', top: '92%', size: 3, o: 0.18, dur: 6.7, sm: true, delay: '3.2s' },
]

const MOTES = [
  { left: '6%', size: 3, dur: 28, delay: 0, x: 18, o: 0.3, bg: 'var(--accent)', hide: 'hidden lg:block' },
  { left: '16%', size: 2, dur: 33, delay: 4, x: -12, o: 0.24, bg: '#d9c7ab', hide: '' },
  { left: '27%', size: 4, dur: 24, delay: 9, x: 22, o: 0.26, bg: 'var(--accent)', hide: '' },
  { left: '39%', size: 2, dur: 29, delay: 2, x: -16, o: 0.22, bg: 'rgba(23,19,16,0.55)', hide: 'hidden lg:block' },
  { left: '51%', size: 3, dur: 26, delay: 12, x: 14, o: 0.3, bg: '#d9c7ab', hide: '' },
  { left: '62%', size: 2, dur: 31, delay: 6, x: -20, o: 0.25, bg: 'var(--accent)', hide: '' },
  { left: '73%', size: 3, dur: 22, delay: 15, x: 20, o: 0.28, bg: '#d9c7ab', hide: 'hidden lg:block' },
  { left: '82%', size: 2, dur: 30, delay: 1, x: -14, o: 0.22, bg: 'var(--accent)', hide: '' },
  { left: '91%', size: 4, dur: 27, delay: 8, x: 16, o: 0.26, bg: 'rgba(23,19,16,0.5)', hide: '' },
  { left: '46%', size: 3, dur: 25, delay: 18, x: -18, o: 0.28, bg: 'var(--accent)', hide: '' },
]

const CARD_DECOR = [
  { type: 'dot', top: '8%', left: '9%', size: 6, color: 'rgba(222,93,20,0.4)' },
  { type: 'square', top: '14%', right: '10%', size: 5, color: 'rgba(23,19,16,0.28)', rotate: 45 },
  { type: 'plus', top: '6%', right: '22%', size: 10, color: 'rgba(23,19,16,0.2)' },
  { type: 'ring', top: '44%', left: '6%', size: 11, color: 'rgba(222,93,20,0.3)' },
  { type: 'dot', top: '58%', left: '14%', size: 4, color: 'rgba(23,19,16,0.25)' },
  { type: 'square', top: '50%', right: '7%', size: 6, color: 'rgba(23,19,16,0.22)' },
  { type: 'plus', bottom: '12%', left: '8%', size: 11, color: 'rgba(222,93,20,0.35)' },
  { type: 'dot', bottom: '20%', left: '16%', size: 3, color: 'rgba(222,93,20,0.3)' },
  { type: 'ring', bottom: '10%', right: '9%', size: 13, color: 'rgba(222,93,20,0.28)' },
  { type: 'dot', bottom: '16%', right: '13%', size: 5, color: 'rgba(23,19,16,0.3)' },
  { type: 'square', bottom: '7%', right: '21%', size: 4, color: 'rgba(23,19,16,0.2)', rotate: 0 },
  { type: 'plus', top: '28%', left: '4%', size: 8, color: 'rgba(222,93,20,0.28)' },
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

function BentoCell({ span = '', delay = 0, tilt = true, className = '', children }) {
  const t = useTilt()
  const handlers = tilt ? { ref: t.ref, onMouseMove: t.onMouseMove, onMouseLeave: t.onMouseLeave } : {}
  return (
    <div className={`bento-in ${span}`} style={{ '--d': `${delay}ms` }}>
      <div {...handlers} className={className}>
        {children}
      </div>
    </div>
  )
}

function HomePage({ pendingTopic, onConsumedTopic, onNavigate, onOpenTopic }) {
  const { addEntry, history, favorites, loading } = useLibrary()
  const { topics, loading: topicsLoading } = useTopics()
  const [active, setActive] = useState('all')
  const [query, setQuery] = useState('')
  const [display, setDisplay] = useState('')
  const [isSpinning, setIsSpinning] = useState(false)
  const [settled, setSettled] = useState(false)
  const [spinStep, setSpinStep] = useState(-1)
  const [burstKey, setBurstKey] = useState(0)
  const [viewKey, setViewKey] = useState(0)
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

  const showPlaceholder = display === ''
  const genreOf = settled ? getGenreFor(topics, display) : null
  const artGenre = settled && genreOf ? genreOf.id : null
  const flickering = isSpinning && spinStep < LAST_STEP
  const tint = GENRE_TINTS[active] ?? GENRE_TINTS.all
  const hasTopics = getPool(topics, active).length > 0
  const recentEntries = history.slice(0, 4)
  const favoriteCards = favorites.slice(0, 3)

  if (topicsLoading) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <span className="text-sm text-charcoal-300">Loading topics…</span>
      </section>
    )
  }

  return (
    <div className="relative flex flex-1 flex-col">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-[36rem] w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(222,93,20,0.14),transparent)] blur-3xl" />
        <div className="absolute -bottom-52 -right-40 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgba(194,168,128,0.1),transparent)] blur-3xl" />
        <div className="absolute -left-44 top-1/3 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(122,92,62,0.14),transparent)] blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-[1360px] flex-1 px-5 pb-12 pt-24 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:gap-7 lg:grid-cols-12 lg:gap-8">
          <BentoCell
            span="lg:col-span-7 lg:row-span-2"
            delay={0}
            className="card-tilt relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-charcoal-950 bg-charcoal-50 shadow-hero hover:border-jade-400 hover:shadow-hero-glow"
          >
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
              <div
                className="orb orb-c"
                style={{
                  background:
                    'radial-gradient(circle at 60% 40%, rgba(156, 58, 14, 0.16), transparent 70%)',
                }}
              />
              <div
                className="orb orb-d"
                style={{
                  background:
                    'radial-gradient(circle at 40% 60%, rgba(222, 93, 20, 0.13), transparent 70%)',
                }}
              />
              <div
                className="orb orb-e"
                style={{
                  background:
                    'radial-gradient(circle at 55% 45%, rgba(169, 143, 104, 0.14), transparent 70%)',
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

              <div
                key={active}
                aria-hidden="true"
                className="animate-fade-in pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-display text-[clamp(4rem,10vw,10rem)] font-bold uppercase leading-none tracking-tight text-charcoal-950/5 lg:block"
              >
                {genreLabel(active)}
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-6 top-6 hidden select-none font-display text-[7rem] font-bold leading-none text-jade-500/5 lg:block"
              >
                ∞
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-16 hidden -rotate-8 select-none font-display text-[clamp(2.5rem,6vw,5.5rem)] font-bold uppercase leading-none tracking-tight text-charcoal-950/5 lg:block"
              >
                DISCOVER
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -right-24 hidden lg:block"
              >
                <svg
                  viewBox="0 0 200 200"
                  fill="none"
                  stroke="var(--accent)"
                  className="h-96 w-96"
                >
                  <circle cx="100" cy="100" r="96" strokeOpacity="0.08" strokeDasharray="3 5" />
                  <circle cx="100" cy="100" r="72" strokeOpacity="0.05" />
                  <circle cx="100" cy="100" r="48" strokeOpacity="0.04" strokeDasharray="2 6" />
                  <circle cx="100" cy="100" r="24" strokeOpacity="0.05" />
                  <path d="M100 4a96 96 0 0 1 96 96" strokeOpacity="0.14" />
                  <path d="M100 28a72 72 0 0 1 72 72" strokeOpacity="0.1" />
                  <path d="M52 100a48 48 0 0 1 48-48" strokeOpacity="0.08" />
                  <path d="M76 100a24 24 0 0 1 24-24" strokeOpacity="0.06" />
                </svg>
                <div className="animate-spin-slower absolute inset-0">
                  <span
                    className="absolute left-1/2 h-2.5 w-2.5 rounded-full bg-jade-500/70"
                    style={{ top: '8px', marginLeft: '-5px' }}
                  />
                </div>
                <div className="animate-spin-slower-rev absolute inset-0">
                  <span
                    className="absolute left-1/2 h-2 w-2 rounded-full bg-jade-500/50"
                    style={{ top: '100px', marginLeft: '-4px' }}
                  />
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 -top-16 hidden lg:block"
              >
                <svg
                  viewBox="0 0 160 160"
                  fill="none"
                  stroke="var(--accent)"
                  className="h-64 w-64"
                >
                  <path d="M160 60a80 80 0 0 0-60-60" strokeOpacity="0.09" />
                  <path d="M160 90a110 110 0 0 0-90-90" strokeOpacity="0.06" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-32 hidden lg:block"
              >
                <svg
                  viewBox="0 0 200 200"
                  fill="none"
                  stroke="var(--accent)"
                  className="h-[30rem] w-[30rem]"
                >
                  <circle cx="100" cy="100" r="96" strokeOpacity="0.06" strokeDasharray="2 5" />
                  <circle cx="100" cy="100" r="72" strokeOpacity="0.05" />
                  <circle cx="100" cy="100" r="48" strokeOpacity="0.04" strokeDasharray="1 4" />
                  <circle cx="100" cy="100" r="24" strokeOpacity="0.06" />
                  <circle cx="100" cy="100" r="12" strokeOpacity="0.07" />
                  <path d="M196 100H4" strokeOpacity="0.05" />
                  <path d="M188.7 136.7 11.3 63.3" strokeOpacity="0.04" />
                  <path d="M167.9 167.9 32.1 32.1" strokeOpacity="0.05" />
                  <path d="M136.7 188.7 63.3 11.3" strokeOpacity="0.04" />
                  <path d="M100 196V4" strokeOpacity="0.05" />
                  <path d="M63.3 188.7 136.7 11.3" strokeOpacity="0.04" />
                  <path d="M32.1 167.9 167.9 32.1" strokeOpacity="0.05" />
                  <path d="M11.3 136.7 188.7 63.3" strokeOpacity="0.04" />
                  <path d="M100 100V6" strokeOpacity="0.12" />
                  <path d="M100 100 196 100" strokeOpacity="0.09" />
                  <path d="M100 100v94" strokeOpacity="0.09" />
                  <path d="M100 100H6" strokeOpacity="0.09" />
                  <path d="m96 6 4-3 4 3" strokeOpacity="0.15" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-[16%] top-[10%] hidden rotate-45 lg:block"
              >
                <svg
                  viewBox="0 0 120 120"
                  fill="none"
                  stroke="var(--accent)"
                  className="h-28 w-28"
                >
                  <circle cx="60" cy="60" r="44" strokeOpacity="0.07" />
                  <path d="M60 12a48 48 0 0 1 48 48" strokeOpacity="0.09" />
                  <path d="M60 30a30 30 0 0 1 30 30" strokeOpacity="0.06" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[24%] top-[50%] hidden -rotate-[20deg] lg:block"
              >
                <svg
                  viewBox="0 0 96 96"
                  fill="none"
                  stroke="var(--accent)"
                  className="h-24 w-24"
                >
                  <circle cx="48" cy="48" r="34" strokeOpacity="0.06" strokeDasharray="2 4" />
                  <path d="M48 8a40 40 0 0 1 40 40" strokeOpacity="0.08" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[8%] left-[40%] hidden rotate-[135deg] lg:block"
              >
                <svg
                  viewBox="0 0 112 112"
                  fill="none"
                  stroke="var(--accent)"
                  className="h-28 w-28"
                >
                  <circle cx="56" cy="56" r="40" strokeOpacity="0.06" />
                  <path d="M56 10a46 46 0 0 1 46 46" strokeOpacity="0.09" />
                  <path d="M56 28a28 28 0 0 1 28 28" strokeOpacity="0.06" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-10 right-8 hidden select-none text-charcoal-950/5 xl:block"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-40 w-40 -rotate-12"
                >
                  <circle cx="10.5" cy="10.5" r="7" />
                  <path d="m21 21-4.3-4.3" />
                  <path d="M10.5 7.5v6M7.5 10.5h6" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 top-1/3 hidden text-charcoal-950/5 xl:block"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-56 w-56 -rotate-6"
                >
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-8 top-20 hidden text-jade-500/5 lg:block"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-28 w-28 rotate-12"
                >
                  <path d="M15 14c.2-1 .7-1.7 1.5-2.5C17.4 10.5 18 9.2 18 8a6 6 0 0 0-12 0c0 1.2.6 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5" />
                  <path d="M9 18h6" />
                  <path d="M10 22h4" />
                </svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-8 top-1/3 hidden select-none font-display text-[9rem] font-bold leading-none text-charcoal-950/5 lg:block"
              >
                ?
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-1/3 hidden xl:block"
              >
                <div className="animate-spin-slower text-charcoal-950/5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-24 w-24"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
                  </svg>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[30%] top-[16%] hidden rotate-[8deg] text-charcoal-950/5 xl:block"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-40 w-40"
                >
                  <path d="m10.065 12.493-6.18 6.181a2 2 0 0 0 2.831 2.831l6.294-6.294" />
                  <path d="m13.938 6.533 6.18-6.181a2 2 0 0 1 2.831 2.831l-6.294 6.294" />
                  <path d="M10.8 12.8a2 2 0 1 0 2.4-3.2 2 2 0 0 0-2.4 3.2Z" />
                </svg>
              </div>

              {DOTS.map((d) => (
                <span
                  key={`${d.left}-${d.top}-${d.size}`}
                  className={`dot ${d.sm ? '' : 'hidden sm:block'}`}
                  style={{
                    left: d.left,
                    top: d.top,
                    width: d.size,
                    height: d.size,
                    animationDelay: d.delay,
                    '--dot-o': d.o,
                    '--dot-dur': `${d.dur}s`,
                  }}
                />
              ))}
              {MOTES.map((m, i) => (
                <span
                  key={`mote-${i}`}
                  className={`mote ${m.hide}`}
                  style={{
                    left: m.left,
                    background: m.bg,
                    '--mote-s': `${m.size}px`,
                    '--mote-x': `${m.x}px`,
                    '--mote-o': m.o,
                    '--mote-dur': `${m.dur}s`,
                    '--mote-delay': `${m.delay}s`,
                  }}
                />
              ))}
              <div className="absolute -bottom-8 -left-8 hidden select-none font-display text-[clamp(5rem,15vw,15rem)] font-bold uppercase leading-none text-charcoal-950/5 lg:block">
                RANDOM
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-14 left-1/2 hidden -translate-x-1/2 select-none font-display text-[clamp(3.5rem,7vw,7rem)] font-bold leading-none text-charcoal-950/5 lg:block"
              >
                ?
              </div>
            </div>

            <div className="relative z-10 flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-7">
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
                        'border-charcoal-950 bg-charcoal-100 text-charcoal-800 hover:bg-charcoal-200'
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
                    className="w-44 rounded-lg border-2 border-charcoal-950 bg-charcoal-100 py-2 pl-9 pr-8 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:border-jade-500 focus:outline-none focus:ring-2 focus:ring-jade-500/30"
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

              <div className="flex flex-1 flex-col items-center justify-center gap-8">
                <div className="w-full max-w-lg">
                  <div className="relative">
                    {settled && <Burst key={burstKey} />}
                    <div aria-hidden className="card-aura" />
                    <div
                      aria-hidden
                      className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-jade-500"
                    />
                    <div
                      key={viewKey}
                      className={`relative rounded-2xl border-2 border-charcoal-950 bg-charcoal-50 p-8 shadow-[5px_5px_0_0_rgba(23,19,16,1)] sm:p-10 ${
                        settled ? 'animate-settle-bounce' : ''
                      }`}
                    >
                      {showPlaceholder && (
                        <>
                          <div
                            aria-hidden
                            className="pointer-events-none absolute inset-3 rounded-xl border border-dashed border-charcoal-950/10"
                          />
                          <div
                            aria-hidden
                            className="pointer-events-none absolute bottom-8 left-8 top-8 hidden w-px bg-charcoal-950/10 sm:block"
                          />
                          <div
                            aria-hidden
                            className="pointer-events-none absolute bottom-8 right-8 top-8 hidden w-px bg-charcoal-950/10 sm:block"
                          />
                          {CARD_DECOR.map((c, i) => {
                            const pos = {
                              top: c.top,
                              left: c.left,
                              right: c.right,
                              bottom: c.bottom,
                              animationDelay: c.delay ? `${c.delay}s` : `${(i % 5) * 0.9}s`,
                            }
                            if (c.type === 'plus') {
                              return (
                                <svg
                                  key={`cd-${i}`}
                                  aria-hidden
                                  className="card-shape"
                                  viewBox="0 0 12 12"
                                  fill="none"
                                  stroke={c.color}
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  style={{ ...pos, width: c.size, height: c.size }}
                                >
                                  <path d="M6 1v10M1 6h10" />
                                </svg>
                              )
                            }
                            const pulse =
                              c.type === 'dot' || c.type === 'ring' ? 'shape-pulse' : ''
                            const shape =
                              c.type === 'square'
                                ? {
                                    background: c.color,
                                    borderRadius: '1px',
                                    transform: c.rotate ? `rotate(${c.rotate}deg)` : undefined,
                                  }
                                : c.type === 'ring'
                                  ? { border: `1px solid ${c.color}`, borderRadius: '9999px' }
                                  : { background: c.color, borderRadius: '9999px' }
                            return (
                              <span
                                key={`cd-${i}`}
                                aria-hidden
                                className={`card-shape ${pulse}`}
                                style={{ ...pos, ...shape, width: c.size, height: c.size }}
                              />
                            )
                          })}
                        </>
                      )}
                      {artGenre && (
                        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-charcoal-950 opacity-[0.06]">
                          <Icon id={artGenre} className="h-36 w-36" />
                        </div>
                      )}
                      <div className="relative z-10 flex min-h-[13rem] items-center justify-center text-center">
                        {showPlaceholder ? (
                          <div className="flex flex-col items-center gap-5">
                            <div className="relative flex h-16 w-16 items-center justify-center">
                              <svg
                                aria-hidden
                                viewBox="0 0 160 160"
                                fill="none"
                                stroke="var(--accent)"
                                className="animate-spin-slower pointer-events-none absolute -inset-12"
                              >
                                <circle cx="80" cy="80" r="34" strokeOpacity="0.1" />
                                <circle cx="80" cy="80" r="46" strokeOpacity="0.08" strokeDasharray="2 5" />
                                <circle cx="80" cy="80" r="58" strokeOpacity="0.06" />
                                <path d="M156 80H4" strokeOpacity="0.07" />
                                <path d="M150.2 109.1 9.8 50.9" strokeOpacity="0.05" />
                                <path d="M133.7 133.7 26.3 26.3" strokeOpacity="0.06" />
                                <path d="M109.1 150.2 50.9 9.8" strokeOpacity="0.05" />
                                <path d="M80 156V4" strokeOpacity="0.07" />
                                <path d="M50.9 150.2 109.1 9.8" strokeOpacity="0.05" />
                                <path d="M26.3 133.7 133.7 26.3" strokeOpacity="0.06" />
                                <path d="M9.8 109.1 150.2 50.9" strokeOpacity="0.05" />
                              </svg>
                              <span aria-hidden className="ping-ring" />
                              <span aria-hidden className="ping-ring" style={{ animationDelay: '1.7s' }} />
                              <span className="animate-pencil-idle relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-charcoal-950 bg-jade-500 text-3xl font-bold text-white">
                                ✎
                              </span>
                            </div>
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
                              flickering
                                ? { animationDuration: `${90 + spinStep * 28}ms` }
                                : undefined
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

              <footer className="flex justify-center pb-1">
                <p
                  key={quoteIdx}
                  className="animate-fade-in max-w-xl text-center text-xs italic leading-relaxed text-charcoal-500"
                >
                  “{QUOTES[quoteIdx]}”
                </p>
              </footer>
            </div>
          </BentoCell>

          <BentoCell
            span="lg:col-span-5"
            delay={90}
            className="card-tilt h-full overflow-hidden rounded-[30px] border-2 border-charcoal-950 bg-jade-500 shadow-amber hover:border-jade-300 hover:shadow-amber-glow"
          >
            <div className="h-full px-1.5 py-1.5">
              <StreakPage compact variant="amber" />
            </div>
          </BentoCell>

          <BentoCell
            span="lg:col-span-5"
            delay={180}
            className="card-tilt flex h-full flex-col rounded-[22px] border-2 border-charcoal-950 bg-charcoal-50 p-5 shadow-card hover:border-jade-400 hover:shadow-card-glow"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xs font-bold uppercase tracking-widest text-charcoal-500">
                Favorites
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('favorites')}
                className="inline-flex shrink-0 items-center gap-1 font-display text-[10px] font-bold uppercase tracking-wider text-jade-600 transition-colors hover:text-jade-700"
              >
                More <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="mt-3 flex-1">
              {favoriteCards.length ? (
                <div className="grid grid-cols-2 gap-2">
                  {favoriteCards.map((entry) => (
                    <article
                      key={entry.id}
                      className="group flex h-full flex-col rounded-xl border-2 border-charcoal-950 bg-charcoal-100 p-2.5 shadow-[2px_2px_0_0_rgba(23,19,16,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_rgba(23,19,16,0.3)]"
                    >
                      <span className="inline-flex shrink-0 self-start rounded-full border-2 border-charcoal-950 bg-charcoal-50 px-2 py-0.5 font-display text-[9px] font-bold uppercase tracking-wider text-charcoal-700">
                        {genreLabel(entry.genre)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenTopic(entry.title)}
                        className="mt-2 block min-w-0 flex-1 text-left"
                      >
                        <span className="line-clamp-2 text-xs font-semibold leading-snug text-charcoal-900 transition-colors group-hover:text-jade-600">
                          {entry.title}
                        </span>
                      </button>
                    </article>
                  ))}
                </div>
              ) : loading ? (
                <p className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-charcoal-950/20 bg-charcoal-100/60 p-3 text-center text-xs text-charcoal-500">
                  Loading favorites…
                </p>
              ) : (
                <p className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-charcoal-950/20 bg-charcoal-100/60 p-3 text-center text-xs text-charcoal-500">
                  No favorites yet.
                </p>
              )}
            </div>
          </BentoCell>

          <BentoCell
            span="lg:col-span-6"
            delay={270}
            className="card-tilt flex h-full flex-col rounded-[22px] border-2 border-charcoal-950 bg-charcoal-50 p-5 shadow-card hover:border-jade-400 hover:shadow-card-glow"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xs font-bold uppercase tracking-widest text-charcoal-500">
                History
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="inline-flex shrink-0 items-center gap-1 font-display text-[10px] font-bold uppercase tracking-wider text-jade-600 transition-colors hover:text-jade-700"
              >
                More <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="mt-3 flex-1">
              {recentEntries.length ? (
                <ul className="divide-y divide-charcoal-950/15 overflow-hidden rounded-xl border-2 border-charcoal-950 bg-charcoal-100">
                  {recentEntries.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => onOpenTopic(entry.title)}
                        className="flex w-full items-center gap-2 px-2.5 py-2 text-left transition-colors hover:bg-charcoal-50/80"
                      >
                        <span className="line-clamp-1 min-w-0 flex-1 text-xs font-semibold text-charcoal-900">
                          {entry.title}
                        </span>
                        <span className="hidden shrink-0 rounded-full border-2 border-charcoal-950 bg-charcoal-50 px-2 py-0.5 font-display text-[9px] font-bold uppercase tracking-wider text-charcoal-700 sm:inline-flex">
                          {genreLabel(entry.genre)}
                        </span>
                        <time className="shrink-0 text-[10px] tabular-nums text-charcoal-500">
                          {entry.time}
                        </time>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : loading ? (
                <p className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-charcoal-950/20 bg-charcoal-100/60 p-3 text-center text-xs text-charcoal-500">
                  Loading history…
                </p>
              ) : (
                <p className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-charcoal-950/20 bg-charcoal-100/60 p-3 text-center text-xs text-charcoal-500">
                  No topics yet — draw one above.
                </p>
              )}
            </div>
          </BentoCell>

          <BentoCell span="lg:col-span-6" delay={360} tilt={false} className="h-full">
            <GenreDonutCard history={history} />
          </BentoCell>

          <BentoCell span="lg:col-span-12" delay={450} tilt={false} className="h-full">
            <ActivityLineCard history={history} />
          </BentoCell>
        </div>
      </div>

      <CompletionBar title={settled ? display : ''} />
    </div>
  )
}

export default HomePage
