import { useState } from 'react'
import useAuth from '../auth/useAuth'
import useLibrary from '../library/useLibrary'
import { supabase } from '../lib/supabase'
import { genreLabel } from '../genresData'

const ACTION_BTN =
  'rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_0_rgba(23,19,16,1)] transition-all hover:bg-jade-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60'
const WARNING_BTN =
  'rounded-full border-2 border-red-900 px-5 py-2 text-sm font-semibold text-red-900 transition-colors hover:bg-red-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-50'
const INPUT_CLS =
  'w-full rounded-lg border-2 border-charcoal-950 bg-charcoal-50 px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:border-jade-500 focus:outline-none focus:ring-2 focus:ring-jade-500/30'

function SectionLabel({ children }) {
  return (
    <h2 className="font-display text-xs font-bold uppercase tracking-widest text-charcoal-300">
      {children}
    </h2>
  )
}

function Card({ children }) {
  return (
    <div className="rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-4 shadow-compact-card">
      {children}
    </div>
  )
}

function CardTitle({ children }) {
  return (
    <p className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-800">
      {children}
    </p>
  )
}

function ConfirmModal({ title, message, confirmLabel, busy, busyLabel = 'Working…', error, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onCancel}
        className="absolute inset-0 bg-charcoal-950/30 backdrop-blur-sm"
      />
      <div className="animate-bar-pop relative w-full max-w-sm rounded-2xl border-2 border-charcoal-950 bg-charcoal-50 p-6 shadow-[6px_6px_0_0_rgba(23,19,16,1)]">
        <p className="font-display text-xl font-bold uppercase leading-tight tracking-wide text-charcoal-950">
          {title}
        </p>
        <p className="mt-2 text-sm text-charcoal-600">{message}</p>
        {error && (
          <p className="mt-3 text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-4 py-2 text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-950"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded-full border-2 border-red-900 bg-red-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

function SettingsPage() {
  const { user, signOut } = useAuth()
  const { history, clearHistory } = useLibrary()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pwMessage, setPwMessage] = useState(null)
  const [pwBusy, setPwBusy] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState(null)
  const [clearOpen, setClearOpen] = useState(false)
  const [clearBusy, setClearBusy] = useState(false)

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (password.length < 6) {
      setPwMessage({ type: 'error', text: 'Password must be at least 6 characters.' })
      return
    }
    if (password !== confirm) {
      setPwMessage({ type: 'error', text: 'Passwords do not match.' })
      return
    }
    setPwBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setPwBusy(false)
    if (error) {
      setPwMessage({ type: 'error', text: error.message })
    } else {
      setPwMessage({ type: 'success', text: 'Password updated successfully.' })
      setPassword('')
      setConfirm('')
    }
  }

  const handleExport = () => {
    if (!history.length) return
    const rows = [
      ['Title', 'Genre', 'Date', 'Time'],
      ...history.map((h) => [
        h.title,
        h.genre ? genreLabel(h.genre) : '',
        h.date ?? '',
        h.time ?? '',
      ]),
    ]
    const csv = rows
      .map((row) => row.map((field) => `"${String(field ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'mrrandom-history.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDeleteAccount = async () => {
    setDeleteBusy(true)
    setDeleteError(null)
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) {
        setDeleteError('You are not signed in. Please sign out and try again.')
        setDeleteBusy(false)
        return
      }
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-account`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      )
      const result = await response.json()
      if (result.success) {
        sessionStorage.setItem('mrrandom_account_deleted', '1')
        await signOut()
        return
      }
      setDeleteError(result.error ?? 'Account could not be deleted.')
    } catch (err) {
      setDeleteError(err?.message ?? 'Account could not be deleted.')
    }
    setDeleteBusy(false)
  }

  const handleClearHistory = async () => {
    setClearBusy(true)
    await clearHistory()
    setClearBusy(false)
    setClearOpen(false)
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-6 pb-14 pt-24">
      <h1 className="font-display text-3xl uppercase tracking-wide text-charcoal-50">
        Settings
      </h1>
      <p className="mt-2 text-sm text-charcoal-400">
        Make MrRandom yours.
      </p>

      <div className="mt-10 flex flex-col gap-10">
        <section>
          <SectionLabel>Account</SectionLabel>

          <div className="mt-3 flex flex-col gap-4">
            <Card>
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-charcoal-950">
                    {user?.email ?? 'Signed in'}
                  </p>
                  <p className="mt-0.5 text-xs text-charcoal-600">
                    Signed in to your account
                  </p>
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  className="shrink-0 rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2 text-sm font-semibold text-white shadow-[3px_3px_0_0_rgba(23,19,16,1)] transition-all hover:bg-jade-600 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  Log Out
                </button>
              </div>
            </Card>

            <Card>
              <CardTitle>Change password</CardTitle>
              <form onSubmit={handleUpdatePassword} className="mt-3 flex flex-col gap-3">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New password"
                  autoComplete="new-password"
                  className={INPUT_CLS}
                />
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  className={INPUT_CLS}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={pwBusy}
                    className={ACTION_BTN}
                  >
                    {pwBusy ? 'Updating…' : 'Update Password'}
                  </button>
                  {pwMessage && (
                    <p
                      className={`text-sm font-medium ${
                        pwMessage.type === 'error' ? 'text-red-800' : 'text-jade-600'
                      }`}
                    >
                      {pwMessage.text}
                    </p>
                  )}
                </div>
              </form>
            </Card>

            <Card>
              <CardTitle>Delete account</CardTitle>
              <p className="mt-1 text-xs text-charcoal-600">
                Permanently delete your account and all associated data.
              </p>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className={`mt-3 ${WARNING_BTN}`}
              >
                Delete Account
              </button>
            </Card>
          </div>
        </section>

        <section>
          <SectionLabel>Data</SectionLabel>

          <div className="mt-3 flex flex-col gap-4">
            <Card>
              <CardTitle>Export history</CardTitle>
              <p className="mt-1 text-xs text-charcoal-600">
                Download your drawing history as a CSV file.
              </p>
              <button
                type="button"
                onClick={handleExport}
                disabled={!history.length}
                className={`mt-3 ${ACTION_BTN}`}
              >
                Export as CSV
              </button>
            </Card>

            <Card>
              <CardTitle>Clear history</CardTitle>
              <p className="mt-1 text-xs text-charcoal-600">
                Delete all your topic history. Streak and Favorites are not affected.
              </p>
              <button
                type="button"
                onClick={() => setClearOpen(true)}
                disabled={!history.length}
                className={`mt-3 ${WARNING_BTN}`}
              >
                Clear History
              </button>
            </Card>
          </div>
        </section>
      </div>

      {deleteOpen && (
        <ConfirmModal
          title="Delete account?"
          message="This will permanently delete your account and all data. This cannot be undone."
          confirmLabel="Confirm Delete"
          busy={deleteBusy}
          busyLabel="Deleting…"
          error={deleteError}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={handleDeleteAccount}
        />
      )}

      {clearOpen && (
        <ConfirmModal
          title="Clear history?"
          message="This will permanently delete all your topic history. Streak and Favorites are not affected."
          confirmLabel="Confirm Clear"
          busy={clearBusy}
          onCancel={() => setClearOpen(false)}
          onConfirm={handleClearHistory}
        />
      )}
    </section>
  )
}

export default SettingsPage
