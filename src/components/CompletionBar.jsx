import { useCallback, useEffect, useRef, useState } from 'react'
import useLibrary from '../library/useLibrary'
import { todayKey } from '../streak/streak'

function CompletionBar({ title }) {
  const { history, setEntryFeeling, markDayComplete } = useLibrary()
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [step, setStep] = useState('confirm')
  const [feeling, setFeeling] = useState('')
  const panelRef = useRef(null)
  const inputRef = useRef(null)
  const closeTimerRef = useRef(null)

  useEffect(() => {
    if (title) {
      setStep('confirm')
      setFeeling('')
      setOpen(true)
      setClosing(false)
    } else {
      setOpen(false)
      setClosing(false)
    }
  }, [title])

  useEffect(() => {
    if (step === 'notes') inputRef.current?.focus()
  }, [step])

  useEffect(
    () => () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    },
    [],
  )

  const dismiss = useCallback(() => {
    if (closing) return
    setClosing(true)
    closeTimerRef.current = setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, 320)
  }, [closing])

  useEffect(() => {
    if (!open || closing) return
    const onPointerDown = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        dismiss()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, closing, dismiss])

  const entry = history.find((h) => h.title === title)
  if (!open || !title || Boolean(entry?.feeling)) return null

  const handleYes = () => {
    markDayComplete(todayKey())
    setStep('notes')
  }

  const handleNo = () => {
    dismiss()
  }

  const handleSave = async () => {
    const text = feeling.trim()
    if (entry && text) {
      await setEntryFeeling(entry.id, text)
    }
    dismiss()
  }

  const handleSkip = () => {
    dismiss()
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Topic completion"
      className={`fixed right-4 top-24 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-5 shadow-[6px_6px_0_0_rgba(23,19,16,1)] ${
        closing ? 'animate-slide-out-right' : 'animate-slide-in-right'
      }`}
    >
      {step === 'confirm' ? (
        <div className="flex flex-col gap-4">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-jade-600">
              Quick check
            </p>
            <p className="mt-1 line-clamp-2 break-words font-display text-xl font-bold uppercase leading-tight tracking-wide text-charcoal-950">
              Have you completed <span className="text-jade-600">{title}</span>?
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleNo}
              className="rounded-full border-2 border-charcoal-950 bg-charcoal-50 px-5 py-2 text-sm font-semibold text-charcoal-900 transition-colors hover:bg-charcoal-200"
            >
              No
            </button>
            <button
              type="button"
              onClick={handleYes}
              className="rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_0_rgba(23,19,16,1)] transition-all hover:bg-jade-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Yes
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-jade-600">
              Nice one
            </p>
            <p className="mt-1 line-clamp-2 break-words font-display text-lg font-bold uppercase leading-tight tracking-wide text-charcoal-950">
              {title}
            </p>
          </div>
          <div>
            <p className="text-sm text-charcoal-600">Want to add a note? (optional)</p>
            <input
              ref={inputRef}
              value={feeling}
              onChange={(e) => setFeeling(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave()
              }}
              placeholder="Add a note… any questions?"
              className="mt-2 w-full rounded-lg border-2 border-charcoal-950 bg-charcoal-50 px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:border-jade-500 focus:outline-none focus:ring-2 focus:ring-jade-500/30"
            />
          </div>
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
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default CompletionBar
