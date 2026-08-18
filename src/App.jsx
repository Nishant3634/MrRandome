import { useCallback, useEffect, useState } from 'react'
import useAuth from './auth/useAuth'
import { LibraryProvider } from './library/LibraryProvider'
import FloatingNav from './components/FloatingNav'
import HomePage from './pages/HomePage'
import HistoryPage from './pages/HistoryPage'
import FavoritesPage from './pages/FavoritesPage'
import SettingsPage from './pages/SettingsPage'
import AuthPage from './pages/AuthPage'
import ResetPasswordPage from './pages/ResetPasswordPage'

const PAGES = {
  home: HomePage,
  history: HistoryPage,
  favorites: FavoritesPage,
  settings: SettingsPage,
}

function Splash() {
  return (
    <div className="flex h-screen items-center justify-center bg-ink-950">
      <span className="flex h-16 w-16 animate-pulse items-center justify-center rounded-2xl border-2 border-charcoal-950 bg-jade-500 text-3xl font-bold text-white">
        ✎
      </span>
    </div>
  )
}

function EmailConfirmedToast({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 4000)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center px-4">
      <div className="animate-bar-pop flex items-center gap-2 rounded-full border-2 border-charcoal-950 bg-jade-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[4px_4px_0_0_rgba(23,19,16,1)]">
        <span aria-hidden="true">✓</span>
        Email confirmed! You're all set.
      </div>
    </div>
  )
}

function AppShell() {
  const [active, setActive] = useState('home')
  const [pendingTopic, setPendingTopic] = useState(null)
  const { signOut, justConfirmed, clearJustConfirmed } = useAuth()
  const [showConfirmed, setShowConfirmed] = useState(justConfirmed)

  const dismissConfirmed = useCallback(() => {
    setShowConfirmed(false)
    clearJustConfirmed()
  }, [clearJustConfirmed])

  const Page = PAGES[active] ?? HomePage

  const openTopic = (title) => {
    setPendingTopic(title ?? null)
    setActive('home')
  }

  return (
    <LibraryProvider>
      <div className="relative flex h-screen flex-col overflow-hidden bg-ink-950">
        <FloatingNav active={active} onChange={setActive} onSignOut={signOut} />
        <main className="flex flex-1 flex-col overflow-y-auto">
          <Page
            onOpenTopic={openTopic}
            onNavigate={setActive}
            pendingTopic={pendingTopic}
            onConsumedTopic={() => setPendingTopic(null)}
          />
        </main>
        {showConfirmed && <EmailConfirmedToast onDone={dismissConfirmed} />}
      </div>
    </LibraryProvider>
  )
}

function App() {
  const { user, loading } = useAuth()

  if (loading) return <Splash />
  if (window.location.pathname === '/reset-password') return <ResetPasswordPage />
  if (!user) return <AuthPage />

  return <AppShell />
}

export default App
