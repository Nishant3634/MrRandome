import { useEffect, useState } from 'react'
import useAuth from '../auth/useAuth'
import { supabase } from '../lib/supabase'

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

function CheckEmailScreen({ variant, email, onBack }) {
  const isUnconfirmed = variant === 'unconfirmed'
  const [cooldown, setCooldown] = useState(0)
  const [resending, setResending] = useState(false)
  const [resendMsg, setResendMsg] = useState(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const handleResend = async () => {
    if (!supabase) return
    setResending(true)
    setResendMsg(null)
    setCooldown(30)
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    setResending(false)
    if (error) {
      setResendMsg({ type: 'error', text: error.message })
    } else {
      setResendMsg({ type: 'success', text: 'Confirmation email sent. Check your inbox.' })
    }
  }

  return (
    <section className="flex flex-1 flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ember-500 text-3xl font-bold text-charcoal-950">
            ✎
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
            {isUnconfirmed ? 'Confirm your email' : 'Check your email'}
          </h1>
          <p className="mt-1 text-sm text-charcoal-600 dark:text-charcoal-400">
            {isUnconfirmed ? (
              <>
                Please confirm your email before signing in. We've sent a confirmation link to{' '}
                <span className="font-semibold">{email}</span> — click it to activate your account,
                then come back and sign in.
              </>
            ) : (
              <>
                We've sent a confirmation link to <span className="font-semibold">{email}</span>.
                Click it to activate your account, then come back and sign in.
              </>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-charcoal-200 bg-white/70 p-6 shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900/70">
          <div className="rounded-lg bg-charcoal-100 px-4 py-3 text-center text-sm font-medium text-charcoal-800 dark:bg-charcoal-800 dark:text-charcoal-200">
            {email}
          </div>

          {resendMsg && (
            <p
              className={`mt-3 text-center text-sm ${
                resendMsg.type === 'error'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-ember-700 dark:text-ember-300'
              }`}
              role={resendMsg.type === 'error' ? 'alert' : 'status'}
            >
              {resendMsg.text}
            </p>
          )}

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="mt-4 w-full rounded-full bg-jade-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-jade-600/25 transition hover:-translate-y-0.5 hover:bg-jade-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-jade-600 dark:bg-jade-400 dark:text-charcoal-950 dark:shadow-jade-400/20 dark:hover:bg-jade-300 dark:disabled:hover:bg-jade-400"
          >
            {resending
              ? 'Sending…'
              : cooldown > 0
                ? `Resend again in ${cooldown}s`
                : 'Resend confirmation email'}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="mt-3 w-full rounded-full border border-charcoal-200 bg-charcoal-100 py-2.5 text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-charcoal-300 dark:hover:text-charcoal-50"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    </section>
  )
}

function ForgotPasswordScreen({ onBack }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const handleSend = async (e) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError(null)
    const { error: sendError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    })
    setBusy(false)
    if (sendError) {
      setError(sendError.message)
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="mb-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ember-500 text-3xl font-bold text-charcoal-950">
              ✎
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-charcoal-900 dark:text-charcoal-50">
              Check your email
            </h1>
            <p className="mt-1 text-sm text-charcoal-600 dark:text-charcoal-400">
              Check your email for a password reset link. We sent one to{' '}
              <span className="font-semibold">{email}</span> — click it to set a new password, then
              sign in.
            </p>
          </div>

          <div className="rounded-2xl border border-charcoal-200 bg-white/70 p-6 shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900/70">
            <div className="rounded-lg bg-charcoal-100 px-4 py-3 text-center text-sm font-medium text-charcoal-800 dark:bg-charcoal-800 dark:text-charcoal-200">
              {email}
            </div>
            <button
              type="button"
              onClick={onBack}
              className="mt-4 w-full rounded-full border border-charcoal-200 bg-charcoal-100 py-2.5 text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-900 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-charcoal-300 dark:hover:text-charcoal-50"
            >
              Back to Sign In
            </button>
          </div>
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
            Enter your email and we'll send you a link to reset your password.
          </p>
        </div>

        <div className="rounded-2xl border border-charcoal-200 bg-white/70 p-6 shadow-sm dark:border-charcoal-800 dark:bg-charcoal-900/70">
          <form onSubmit={handleSend} className="flex flex-col gap-4">
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
            {error && (
              <p className="text-sm text-red-600 dark:text-red-400" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-jade-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-jade-600/25 transition hover:-translate-y-0.5 hover:bg-jade-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-jade-600 dark:bg-jade-400 dark:text-charcoal-950 dark:shadow-jade-400/20 dark:hover:bg-jade-300 dark:disabled:hover:bg-jade-400"
            >
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="text-center text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-charcoal-50"
            >
              Back to Sign In
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

function AuthPage() {
  const { signIn, signUp, configError } = useAuth()
  const [mode, setMode] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('forgot') === '1' ? 'forgot' : 'signin'
  })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(() => {
    const deleted = sessionStorage.getItem('mrrandom_account_deleted')
    if (deleted) {
      sessionStorage.removeItem('mrrandom_account_deleted')
      return 'Account deleted. Sorry to see you go.'
    }
    return null
  })
  const [submitting, setSubmitting] = useState(false)
  const [pendingEmail, setPendingEmail] = useState(null)
  const [confirmVariant, setConfirmVariant] = useState('signup')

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
    if (mode === 'signin') {
      if (result && /not confirmed/i.test(result)) {
        setConfirmVariant('unconfirmed')
        setPendingEmail(email)
      } else if (result) {
        setError(result)
      }
    } else if (result) {
      setError(result)
    } else {
      setConfirmVariant('signup')
      setPendingEmail(email)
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

  if (pendingEmail) {
    return (
      <CheckEmailScreen
        variant={confirmVariant}
        email={pendingEmail}
        onBack={() => {
          setPendingEmail(null)
          setMode('signin')
          setError(null)
        }}
      />
    )
  }

  if (mode === 'forgot') {
    return (
      <ForgotPasswordScreen
        onBack={() => {
          setMode('signin')
          setError(null)
        }}
      />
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

            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => {
                  setMode('forgot')
                  setError(null)
                  setNotice(null)
                }}
                className="text-center text-sm font-medium text-charcoal-600 transition-colors hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-charcoal-50"
              >
                Forgot password?
              </button>
            )}
          </form>
        </div>
      </div>
    </section>
  )
}

export default AuthPage
