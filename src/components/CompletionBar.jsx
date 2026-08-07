import { useEffect, useRef, useState } from 'react'
import useLibrary from '../library/useLibrary'
import { todayKey } from '../streak/streak'

function CompletionBar({ title }) {
  const { history, setEntryFeeling, markDayComplete } = useLibrary()
  const [completing, setCompleting] = useState(false)
  const [feeling, setFeeling] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    setCompleting(false)
    setFeeling('')
  }, [title])

  if (!title) return null

  const entry = history.find((h) => h.title === title)
  const done = Boolean(entry?.feeling)

  const handleComplete = () => {
    markDayComplete(todayKey())
    setCompleting(true)
  }

  const handleSave = async () => {
    const text = feeling.trim()
    if (entry && text) {
      await setEntryFeeling(entry.id, text)
    }
    setCompleting(false)
  }

  const handleSkip = () => {
    setCompleting(false)
    setFeeling('')
  }

  return (
    <div className="sticky bottom-0 z-20 border-t-2 border-charcoal-950 bg-charcoal-50/95 px-6 py-3 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        {completing ? (
          <div className="animate-bar-pop flex w-full flex-col gap-2">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-jade-600">
              YOOOOOO... you've done this! 🎉
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={inputRef}
                value={feeling}
                onChange={(e) => setFeeling(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave()
                }}
                placeholder="What did you feel?"
                autoFocus
                className="min-w-0 flex-1 rounded-lg border-2 border-charcoal-950 bg-charcoal-50 px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:border-jade-500 focus:outline-none focus:ring-2 focus:ring-jade-500/30"
              />
              <button
                type="button"
                onClick={handleSave}
                className="shrink-0 rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_0_rgba(23,19,16,1)] transition-all hover:bg-jade-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                Save
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="shrink-0 rounded-full px-3 py-2 text-sm font-medium text-charcoal-500 transition-colors hover:text-charcoal-950"
              >
                Skip
              </button>
            </div>
          </div>
        ) : done ? (
          <div className="animate-bar-pop flex min-w-0 items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-charcoal-950 bg-jade-500 text-xs font-bold text-white">
              ✓
            </span>
            <span className="truncate text-sm font-medium text-charcoal-900">
              {title}
            </span>
            {entry.feeling && (
              <span className="hidden truncate text-sm italic text-ember-600 sm:inline">
                “{entry.feeling}”
              </span>
            )}
          </div>
        ) : (
          <>
            <span className="min-w-0 truncate text-sm font-medium text-charcoal-900">
              {title}
            </span>
            <button
              type="button"
              onClick={handleComplete}
              className="shrink-0 rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_0_rgba(23,19,16,1)] transition-all hover:bg-jade-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Complete
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default CompletionBar
