import { Fragment, useEffect, useMemo, useState } from 'react'
import useLibrary from '../library/useLibrary'
import {
  currentStreak,
  longestStreak,
  streakMotivation,
  toDateKey,
  todayKey,
} from '../streak/streak'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function FlameIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  )
}

function monthLabel(year, month) {
  return new Date(year, month).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })
}

function formatDayLabel(key) {
  return new Date(`${key}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function buildWeeks(year, month) {
  const firstDow = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const total = Math.ceil((firstDow + daysInMonth) / 7) * 7

  const cells = []
  for (let i = firstDow - 1; i >= 0; i -= 1) {
    cells.push({ key: toDateKey(new Date(year, month, -i)), inMonth: false })
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ key: toDateKey(new Date(year, month, d)), inMonth: true })
  }
  for (let i = cells.length; i < total; i += 1) {
    cells.push({
      key: toDateKey(new Date(year, month + 1, i - firstDow - daysInMonth + 1)),
      inMonth: false,
    })
  }

  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

function StreakPage({ compact = false, variant = 'cream' }) {
  const amber = variant === 'amber'
  const { history, completedDays, loading } = useLibrary()
  const now = new Date()
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() })
  const [popover, setPopover] = useState(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setPopover(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const doneSet = useMemo(() => new Set(completedDays), [completedDays])
  const today = todayKey()

  const current = currentStreak(completedDays)
  const longest = longestStreak(completedDays)
  const motivation = streakMotivation(current)
  const weeks = useMemo(() => buildWeeks(view.year, view.month), [view.year, view.month])

  const popoverTopics = useMemo(
    () => (popover ? history.filter((h) => h.date === popover.key) : []),
    [popover, history],
  )

  const goPrev = () => {
    setPopover(null)
    setView((v) => (v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 }))
  }

  const goNext = () => {
    setPopover(null)
    setView((v) =>
      v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 },
    )
  }

  const handleDayClick = (key, e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const above = rect.top > 240
    setPopover({
      key,
      above,
      left: Math.max(8, Math.min(rect.left, window.innerWidth - 264)),
      top: above ? rect.top - 12 : rect.bottom + 12,
    })
  }

  if (loading) {
    return (
      <section
        className={`mx-auto w-full ${
          compact
            ? 'flex h-full max-w-none items-center justify-center px-2 py-2'
            : 'flex max-w-3xl items-center justify-center px-6 py-8'
        }`}
      >
        <span className="text-sm text-charcoal-500">Loading streak…</span>
      </section>
    )
  }

  return (
    <section
      className={`mx-auto w-full ${
        compact ? 'flex h-full max-w-none flex-col px-2 py-2' : 'max-w-3xl px-6 py-8'
      }`}
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-center gap-4">
          <span
            className={`flex shrink-0 items-center justify-center rounded-2xl border-2 border-charcoal-950 ${
              amber
                ? 'bg-charcoal-950 text-jade-400'
                : 'bg-jade-500 text-white'
            } ${compact ? 'h-12 w-12' : 'h-16 w-16'}`}
          >
            <FlameIcon className={compact ? 'h-6 w-6' : 'h-9 w-9'} />
          </span>
          <div>
            <div className="flex items-baseline gap-2">
              <span
                className={`font-display font-bold leading-none ${
                  amber ? 'text-charcoal-50' : 'text-charcoal-950'
                } ${compact ? 'text-4xl' : 'text-6xl'}`}
              >
                {current}
              </span>
              <span
                className={`font-display font-bold uppercase tracking-wide ${
                  amber ? 'text-charcoal-200' : 'text-charcoal-700'
                } ${compact ? 'text-sm' : 'text-lg'}`}
              >
                day streak
              </span>
            </div>
            <p
              className={`mt-1 ${compact ? 'text-xs' : 'text-sm'} ${
                amber ? 'text-charcoal-300' : 'text-charcoal-500'
              }`}
            >
              {motivation}
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-3 rounded-2xl border-2 border-charcoal-950 px-5 py-3 ${
            amber ? 'bg-charcoal-950/20' : 'bg-charcoal-100'
          }`}
        >
          <span
            className={`font-display text-xs font-bold uppercase tracking-widest ${
              amber ? 'text-charcoal-200' : 'text-jade-600'
            }`}
          >
            Longest
          </span>
          <span
            className={`font-display font-bold leading-none ${
              amber ? 'text-charcoal-50' : 'text-charcoal-950'
            } ${compact ? 'text-2xl' : 'text-3xl'}`}
          >
            {longest}
          </span>
          <span className={`text-sm ${amber ? 'text-charcoal-300' : 'text-charcoal-500'}`}>
            days
          </span>
        </div>
      </div>

      {completedDays.length === 0 && (
        <div
          className={`mt-6 rounded-2xl border-2 border-charcoal-950 px-4 py-3 text-sm ${
            amber
              ? 'bg-charcoal-950/25 text-charcoal-200'
              : 'bg-charcoal-100 text-charcoal-600'
          }`}
        >
          Complete a topic on Home to light up your first day.
        </div>
      )}

      <div
        className={`relative overflow-hidden rounded-3xl border-2 border-charcoal-950 ${
          amber ? 'bg-charcoal-950/15' : 'bg-charcoal-50 shadow-xl shadow-charcoal-950/10'
        } ${compact ? 'mt-2 flex flex-1 flex-col' : 'mt-8'}`}
      >
        <div className={compact ? 'flex flex-1 flex-col p-3' : 'relative p-5'}>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous month"
              className={`flex items-center justify-center rounded-full border-2 border-charcoal-950 transition-colors hover:bg-charcoal-200 hover:text-charcoal-950 ${
                amber ? 'bg-charcoal-950/20 text-charcoal-50 hover:bg-charcoal-950/35' : 'bg-charcoal-100 text-charcoal-800'
              } ${compact ? 'h-8 w-8' : 'h-9 w-9'}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <h2
              className={`font-display text-xl font-bold uppercase tracking-wide ${
                amber ? 'text-charcoal-50' : 'text-charcoal-950'
              }`}
            >
              {monthLabel(view.year, view.month)}
            </h2>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next month"
              className={`flex items-center justify-center rounded-full border-2 border-charcoal-950 transition-colors hover:bg-charcoal-200 hover:text-charcoal-950 ${
                amber ? 'bg-charcoal-950/20 text-charcoal-50 hover:bg-charcoal-950/35' : 'bg-charcoal-100 text-charcoal-800'
              } ${compact ? 'h-8 w-8' : 'h-9 w-9'}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div key={`${view.year}-${view.month}`}>
            <div className="mt-5 flex w-full">
              {WEEKDAYS.map((d, i) => (
                <Fragment key={`${d}-${i}`}>
                  <span className="w-2 shrink-0" aria-hidden="true" />
                  <span
                    className={`flex-1 pb-2 text-center font-display text-xs font-bold uppercase tracking-wider ${
                      amber ? 'text-charcoal-200' : 'text-jade-600'
                    }`}
                  >
                    {d}
                  </span>
                </Fragment>
              ))}
            </div>

            <div className={`mt-2 flex flex-col gap-1.5 ${compact ? 'flex-1' : ''}`}>
              {weeks.map((week, wi) => {
                const weekHasToday = week.some((c) => c.key === today)
                return (
                  <div
                    className={`relative flex w-full ${compact ? 'flex-1' : ''}`}
                    key={wi}
                  >
                    {weekHasToday && (
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 rounded-2xl ${
                          amber ? 'bg-charcoal-950/15' : 'bg-charcoal-100/80'
                        }`}
                      />
                    )}
                    {week.map((cell, i) => {
                      const key = cell.key
                      const inMonth = cell.inMonth
                      const prevKey = i > 0 ? week[i - 1].key : null
                      const isDone = Boolean(key && inMonth && doneSet.has(key))
                      const prevDone = Boolean(prevKey && doneSet.has(prevKey))
                      const connect = isDone && prevDone
                      const isToday = key === today
                      const dayNum = key ? Number(key.slice(8)) : null

                      return (
                        <Fragment key={`${wi}-${i}`}>
                          <span
                            className="relative z-10 flex w-2 shrink-0 items-center"
                            aria-hidden="true"
                          >
                            {connect && (
                              <span
                                className={`absolute inset-x-[-14px] top-1/2 h-[3px] -translate-y-1/2 rounded-full ${
                                  amber
                                    ? 'bg-gradient-to-r from-charcoal-50 via-charcoal-100 to-charcoal-50'
                                    : 'bg-gradient-to-r from-jade-400 via-jade-500 to-jade-400'
                                }`}
                              />
                            )}
                          </span>

                          {inMonth ? (
                            <button
                              type="button"
                              onClick={isDone ? (e) => handleDayClick(key, e) : undefined}
                              disabled={!isDone}
                              aria-label={isDone ? `${dayNum} — completed` : `${dayNum}${isToday ? ' — today' : ''}`}
                              className={`streak-cell group relative z-10 flex w-full flex-1 items-center justify-center rounded-xl transition-colors duration-200 ${
                                compact ? 'min-h-10' : 'h-16'
                              } ${isDone ? 'cursor-pointer' : ''}`}
                              style={{ '--i': wi * 7 + i }}
                            >
                              {isDone ? (
                                <span
                                  className={`flex items-center justify-center rounded-full text-xs font-bold transition-transform duration-200 group-hover:scale-110 ${
                                    amber
                                      ? 'bg-charcoal-50 text-charcoal-950'
                                      : 'bg-jade-500 text-white'
                                  }${
                                    compact ? 'h-7 w-7' : 'h-9 w-9'
                                  }${isToday ? ' ring-2 ring-charcoal-950' : ''}`}
                                >
                                  {dayNum}
                                </span>
                              ) : isToday ? (
                                <span className={`flex items-center justify-center rounded-full bg-charcoal-950 text-xs font-bold text-charcoal-50 ${
                                  compact ? 'h-7 w-7' : 'h-9 w-9'
                                }`}>
                                  {dayNum}
                                </span>
                              ) : (
                                <span className={`text-xs font-bold ${amber ? 'text-charcoal-100' : 'text-charcoal-900'}`}>
                                  {dayNum}
                                </span>
                              )}
                            </button>
                          ) : (
                            <span
                              className={`flex w-full flex-1 items-center justify-center rounded-xl ${
                                compact ? 'min-h-10' : 'h-16'
                              }`}
                            >
                              <span className={`text-xs font-medium ${amber ? 'text-charcoal-200 opacity-40' : 'text-charcoal-300 opacity-60'}`}>
                                {dayNum}
                              </span>
                            </span>
                          )}
                        </Fragment>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {popover && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPopover(null)} aria-hidden="true" />
          <div
            className="animate-popover-in fixed z-50 w-60 rounded-2xl border-2 border-charcoal-950 bg-charcoal-50 p-3 shadow-[4px_4px_0_0_rgba(23,19,16,1)]"
            style={{
              left: popover.left,
              top: popover.top,
              transform: popover.above ? 'translateY(-100%)' : undefined,
            }}
          >
            <p className="font-display text-xs font-bold uppercase tracking-widest text-jade-600">
              {formatDayLabel(popover.key)}
            </p>
            {popoverTopics.length ? (
              <ul className="mt-2 flex max-h-40 flex-col gap-1.5 overflow-y-auto">
                {popoverTopics.map((h) => (
                  <li key={h.id}>
                    <span className="text-sm leading-snug text-charcoal-900">
                      {h.title}
                    </span>
                    {h.notes && (
                      <span className="block text-xs italic text-ember-600">
                        “{h.notes}”
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-charcoal-500">
                You completed a drawing this day.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default StreakPage
