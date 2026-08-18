import { useState } from 'react'
import useAuth from '../auth/useAuth'
import { supabase } from '../lib/supabase'

const INPUT_CLS =
  'w-full rounded-lg border border-charcoal-200 bg-charcoal-50 px-3 py-2 text-sm text-charcoal-800 placeholder:text-charcoal-400 focus:border-charcoal-400 focus:outline-none focus:ring-2 focus:ring-charcoal-300 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-charcoal-100 dark:placeholder:text-charcoal-500 dark:focus:border-charcoal-500 dark:focus:ring-charcoal-700'
const PRIMARY_BTN =
  'w-full rounded-full bg-jade-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-jade-600/25 transition hover:-translate-y-0.5 hover:bg-jade-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-jade-600 dark:bg-jade-400 dark:text-charcoal-950 dark:shadow-jade-400/20 dark:hover:bg-jade-300 dark:disabled:hover:bg-jade-400'

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal-500 dark:text-charcoal-400">
        {label}
      </span>
      <input {...props} className={INPUT_CLS} />
    </label>
  )
}

function ResetPasswordPage() {
  const { recoveryActive, signOut } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const goToSignIn = () => {
    window.location.href = window.location.origin
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    setError(null)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setError(updateError.message)
      setBusy(false)
      return
    }
    await signOut()
    setBusy(false)
    setDone(true)
    setTimeout(goToSignIn, 2500)
  }

  if (!recoveryActive) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ember-500 text-3xl font-bold text-charcoal-950">
            ✎
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
            Reset password
          </h1>
          <p className="mt-2 text-sm text-charcoal-600 dark:text-charcoal-400">
            This reset link is invalid or has expired. Request a new one to continue.
          </p>
          <button
            type="button"
            onClick={() => {
              window.location.href = window.location.origin + '/?forgot=1'
            }}
            className={`mt-6 ${PRIMARY_BTN}`}
          >
            Request a new reset link
          </button>
        </div>
      </section>
    )
  }

  if (done) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-jade-500 text-3xl font-bold text-white">
            ✓
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
            Password updated!
          </h1>
          <p className="mt-2 text-sm text-charcoal-600 dark:text-charcoal-400">
            Sign in with your new password.
          </p>
          <button type="button" onClick={goToSignIn} className={`mt-6 ${PRIMARY_BTN}`}>
            Go to Sign In
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-1 flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ember-500 text-3xl font-bold text-charcoal-950">
            ✎
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
            Reset password
          </h1>
          <p className="mt-1 text-sm text-charcoal-600 dark:text-charcoal-400">
            Choose a new password for your account.
          </p>
        </div>

        <div className="rounded-2xl border border-charcoal-200 bg-white/70 p-6 shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900/70">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field
              label="New password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
            />
            <Field
              label="Confirm new password"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
            />
            {error && (
              <p className="text-sm text-red-600 dark:text-red-400" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className={PRIMARY_BTN}>
              {busy ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default ResetPasswordPage