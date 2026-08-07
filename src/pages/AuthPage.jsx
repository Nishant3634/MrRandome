import { useState } from 'react'
import useAuth from '../auth/useAuth'

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal-500 dark:text-charcoal-400">
        {label}
      </span>
      <input
        {...props}
        className="w-full rounded-lg border border-charcoal-200 bg-charcoal-50 px-3 py-2 text-sm text-charcoal-800 placeholder:text-charcoal-400 focus:border-charcoal-400 focus:outline-none focus:ring-2 focus:ring-charcoal-300 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-charcoal-100 dark:placeholder:text-charcoal-500 dark:focus:border-charcoal-500 dark:focus:ring-charcoal-700"
      />
    </label>
  )
}

function AuthPage() {
  const { signIn, signUp, configError } = useAuth()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)
    const result =
      mode === 'signin'
        ? await signIn(email, password)
        : await signUp(email, password)
    setSubmitting(false)
    if (result) setError(result)
    else if (mode === 'signup') {
      setNotice('Account created. Check your email to confirm, then sign in.')
      setMode('signin')
    }
  }

  if (configError) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-md rounded-2xl border border-charcoal-200 bg-white/70 p-8 text-center shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900/70">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal-200 text-2xl text-charcoal-600 dark:bg-charcoal-800 dark:text-charcoal-300">
            ✎
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
            Supabase not configured
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-600 dark:text-charcoal-400">
            Open <code className="rounded bg-charcoal-100 px-1.5 py-0.5 dark:bg-charcoal-800">.env.local</code>{' '}
            and paste your project URL and anon key. Then run{' '}
            <code className="rounded bg-charcoal-100 px-1.5 py-0.5 dark:bg-charcoal-800">npm run dev</code>.
          </p>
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
            MrRandom
          </h1>
          <p className="mt-1 text-sm text-charcoal-600 dark:text-charcoal-400">
            Draw a topic, explore the world.
          </p>
        </div>

        <div className="rounded-2xl border border-charcoal-200 bg-white/70 p-6 shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900/70">
          <div className="mb-5 flex rounded-full border border-charcoal-200 bg-charcoal-100 p-1 dark:border-charcoal-800 dark:bg-charcoal-800">
            {['signin', 'signup'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m)
                  setError(null)
                  setNotice(null)
                }}
                className={`flex-1 rounded-full py-1.5 text-sm font-medium transition-colors ${
                  mode === m
                    ? 'bg-jade-600 text-white dark:bg-jade-400 dark:text-charcoal-950'
                    : 'text-charcoal-600 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-charcoal-50'
                }`}
              >
                {m === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
            <Field
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
            />

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="text-sm text-ember-700 dark:text-ember-300" role="status">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-jade-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-jade-600/25 transition hover:-translate-y-0.5 hover:bg-jade-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-jade-600 dark:bg-jade-400 dark:text-charcoal-950 dark:shadow-jade-400/20 dark:hover:bg-jade-300 dark:disabled:hover:bg-jade-400"
            >
              {submitting ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default AuthPage
