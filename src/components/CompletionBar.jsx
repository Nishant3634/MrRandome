import { useEffect, useRef, useState } from 'react'
import useLibrary from '../library/useLibrary'
import { todayKey } from '../streak/streak'

function CompletionBar({ title }) {
  const { history, setEntryFeeling, markDayComplete } = useLibrary()
  const [phase, setPhase] = useState('confirm')
  const [feeling, setFeeling] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    setPhase('confirm')
    setFeeling('')
  }, [title])

  if (!title) return null

  const entry = history.find((h) => h.title === title)
  if (Boolean(entry?.feeling) || phase === 'done') return null

  const handleConfirm = () => {
    markDayComplete(todayKey())
    setPhase('notes')
  }

  const handleDismiss = () => {
    setPhase('done')
  }

  const handleSave = async () => {
    const text = feeling.trim()
    if (entry && text) {
      await setEntryFeeling(entry.id, text)
    }
    setPhase('done')
  }

  const handleSkip = () => {
    setPhase('done')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={handleDismiss}
        className="absolute inset-0 bg-charcoal-950/30 backdrop-blur-sm"
      />
      <div className="animate-bar-pop relative w-full max-w-sm rounded-2xl border-2 border-charcoal-950 bg-charcoal-50 p-6 shadow-[6px_6px_0_0_rgba(23,19,16,1)]">
        {phase === 'confirm' ? (
          <div className="flex flex-col gap-4">
            <p className="font-display text-xl font-bold uppercase leading-tight tracking-wide text-charcoal-950">
              Have you completed it?
            </p>
            <p className="line-clamp-2 text-sm text-charcoal-600">{title}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleDismiss}
                className="rounded-full px-4 py-2 text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-950"
              >
                Not yet
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_0_rgba(23,19,16,1)] transition-all hover:bg-jade-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                Completed
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="font-display text-lg font-bold uppercase tracking-wide text-jade-600">
              YOOOOOO... you've done this! 🎉
            </p>
            <p className="font-display text-xl font-bold uppercase leading-tight tracking-wide text-charcoal-950">
              Do you want to write anything about it?
            </p>
            <input
              ref={inputRef}
              value={feeling}
              onChange={(e) => setFeeling(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave()
              }}
              placeholder="Add a note… any questions?"
              autoFocus
              className="rounded-lg border-2 border-charcoal-950 bg-charcoal-50 px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:border-jade-500 focus:outline-none focus:ring-2 focus:ring-jade-500/30"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleSkip}
                className="rounded-full px-4 py-2 text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-950"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_0_rgba(23,19,16,1)] transition-all hover:bg-jade-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CompletionBar
