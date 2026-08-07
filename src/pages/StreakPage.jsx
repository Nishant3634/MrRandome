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

function StreakPage() {
  const { history, completedDays } = useLibrary()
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
  const lastDone = useMemo(
    () => (completedDays.length ? completedDays.reduce((a, b) => (a > b ? a : b)) : null),
    [completedDays],
  )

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

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-ember-500/15 text-ember-500 dark:bg-ember-500/25 dark:text-ember-400">
            <FlameIcon className="h-9 w-9" />
          </span>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold tracking-tight text-charcoal-900 dark:text-charcoal-50">
                {current}
              </span>
              <span className="text-lg font-medium text-charcoal-600 dark:text-charcoal-300">
                day streak
              </span>
            </div>
            <p className="mt-1 text-sm text-charcoal-500 dark:text-charcoal-400">{motivation}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-charcoal-200 bg-white/50 px-4 py-3 dark:border-charcoal-800 dark:bg-charcoal-900/50">
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 dark:text-charcoal-500">
            Longest
          </span>
          <span className="text-2xl font-semibold text-charcoal-900 dark:text-charcoal-50">
            {longest}
          </span>
          <span className="text-sm text-charcoal-500 dark:text-charcoal-400">days</span>
        </div>
      </div>

      {completedDays.length === 0 && (
        <div className="mt-6 rounded-xl border border-charcoal-200/80 bg-white/50 px-4 py-3 text-sm text-charcoal-500 backdrop-blur-sm dark:border-charcoal-800 dark:bg-charcoal-900/50 dark:text-charcoal-400">
          Complete a topic on Home to light up your first day.
        </div>
      )}

      <div className="relative mt-8 overflow-hidden rounded-2xl border border-charcoal-200/80 bg-white/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-sm dark:border-charcoal-800 dark:bg-charcoal-900/50 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/50 to-transparent dark:from-white/[0.03]"
        />
        <div className="relative p-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-charcoal-200 bg-charcoal-50 text-charcoal-600 transition-colors hover:bg-charcoal-200 hover:text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-charcoal-300 dark:hover:text-charcoal-50"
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
            <h2 className="text-base font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
              {monthLabel(view.year, view.month)}
            </h2>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-charcoal-200 bg-charcoal-50 text-charcoal-600 transition-colors hover:bg-charcoal-200 hover:text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-charcoal-300 dark:hover:text-charcoal-50"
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
            <div className="mt-5 flex w-full border-b border-charcoal-200/70 dark:border-charcoal-800">
              {WEEKDAYS.map((d, i) => (
                <Fragment key={`${d}-${i}`}>
                  <span className="w-2 shrink-0" aria-hidden="true" />
                  <span className="flex-1 pb-2 text-center text-xs font-semibold uppercase tracking-wider text-charcoal-400 dark:text-charcoal-600">
                    {d}
                  </span>
                </Fragment>
              ))}
            </div>

            <div className="mt-2 flex flex-col gap-1.5">
              {weeks.map((week, wi) => (
                <div className="relative flex w-full" key={wi}>
                  {week.map((cell, i) => {
                    const key = cell.key
                    const inMonth = cell.inMonth
                    const prevKey = i > 0 ? week[i - 1].key : null
                    const isDone = Boolean(key && inMonth && doneSet.has(key))
                    const prevDone = Boolean(prevKey && doneSet.has(prevKey))
                    const connect = isDone && prevDone
                    const isToday = key === today
                    const isAnchor = isDone && key === lastDone
                    const dayNum = key ? Number(key.slice(8)) : null

                    return (
                      <Fragment key={`${wi}-${i}`}>
                        <span
                          className="relative z-10 flex w-2 shrink-0 items-center"
                          aria-hidden="true"
                        >
                          {connect && (
                            <span className="absolute inset-x-[-14px] top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-jade-600/80 via-jade-400 to-jade-600/80 shadow-[0_0_6px_var(--accent-glow)] dark:from-jade-400/80 dark:via-jade-300 dark:to-jade-400/80" />
                          )}
                        </span>

                        {inMonth ? (
                          <button
                            type="button"
                            onClick={isDone ? (e) => handleDayClick(key, e) : undefined}
                            disabled={!isDone}
                            aria-label={isDone ? `${dayNum} — completed` : `${dayNum}${isToday ? ' — today' : ''}`}
                            className={`streak-cell group relative flex h-16 w-full flex-1 items-center justify-center rounded-xl transition-colors duration-200 ${
                              isDone
                                ? 'cursor-pointer bg-white/80 hover:bg-white/95 dark:bg-white/[0.08] dark:hover:bg-white/[0.12]'
                                : 'bg-white/70 dark:bg-white/[0.05]'
                            }`}
                            style={{ '--i': wi * 7 + i }}
                          >
                            {isDone ? (
                              <span
                                className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-jade-500 to-jade-700 text-xs font-bold text-white shadow-[0_2px_12px_-2px_var(--accent-glow)] transition-transform duration-200 group-hover:scale-110 dark:from-jade-400 dark:to-jade-600 dark:text-charcoal-950 ${
                                  isAnchor ? 'streak-pulse' : ''
                                }`}
                              >
                                {dayNum}
                              </span>
                            ) : (
                              <span
                                className={`text-xs ${
                                  isToday
                                    ? 'font-bold text-jade-700 dark:text-jade-300'
                                    : 'font-semibold text-charcoal-800 dark:text-charcoal-100'
                                }`}
                              >
                                {dayNum}
                              </span>
                            )}
                            {isToday && (
                              <>
                                <span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-jade-600/60 dark:ring-jade-400/60" />
                                <span className="today-glow pointer-events-none absolute inset-0 rounded-xl" />
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="flex h-16 w-full flex-1 items-center justify-center rounded-xl">
                            <span className="text-xs font-medium text-charcoal-300 dark:text-charcoal-700">
                              {dayNum}
                            </span>
                          </span>
                        )}
                      </Fragment>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {popover && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPopover(null)} aria-hidden="true" />
          <div
            className="animate-popover-in fixed z-50 w-60 rounded-xl border border-charcoal-200 bg-white/95 p-3 shadow-xl backdrop-blur-sm dark:border-charcoal-800 dark:bg-charcoal-900/95"
            style={{
              left: popover.left,
              top: popover.top,
              transform: popover.above ? 'translateY(-100%)' : undefined,
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 dark:text-charcoal-500">
              {formatDayLabel(popover.key)}
            </p>
            {popoverTopics.length ? (
              <ul className="mt-2 flex max-h-40 flex-col gap-1.5 overflow-y-auto">
                {popoverTopics.map((h) => (
                  <li key={h.id}>
                    <span className="text-sm leading-snug text-charcoal-700 dark:text-charcoal-200">
                      {h.title}
                    </span>
                    {h.feeling && (
                      <span className="block text-xs italic text-ember-600 dark:text-ember-300">
                        “{h.feeling}”
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-charcoal-500 dark:text-charcoal-400">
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
