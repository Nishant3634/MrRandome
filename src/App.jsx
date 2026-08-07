import { useState } from 'react'
import useAuth from './auth/useAuth'
import { LibraryProvider } from './library/LibraryProvider'
import Sidebar from './components/Sidebar'
import HomePage from './pages/HomePage'
import HistoryPage from './pages/HistoryPage'
import StreakPage from './pages/StreakPage'
import FavoritesPage from './pages/FavoritesPage'
import StatsPage from './pages/StatsPage'
import SettingsPage from './pages/SettingsPage'
import AuthPage from './pages/AuthPage'

const PAGES = {
  home: HomePage,
  history: HistoryPage,
  streak: StreakPage,
  favorites: FavoritesPage,
  stats: StatsPage,
  settings: SettingsPage,
}

function Splash() {
  return (
    <div className="flex h-screen items-center justify-center bg-charcoal-50">
      <span className="flex h-16 w-16 animate-pulse items-center justify-center rounded-2xl border-2 border-charcoal-950 bg-jade-500 text-3xl font-bold text-white">
        ✎
      </span>
    </div>
  )
}

function AppShell() {
  const [active, setActive] = useState('home')
  const [pendingTopic, setPendingTopic] = useState(null)
  const { signOut } = useAuth()

  const Page = PAGES[active] ?? HomePage

  const openTopic = (title) => {
    setPendingTopic(title ?? null)
    setActive('home')
  }

  return (
    <LibraryProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar active={active} onChange={setActive} />
        <main className="flex flex-1 flex-col overflow-y-auto">
          <header className="flex h-16 shrink-0 items-center justify-end gap-2 border-b-2 border-charcoal-950 bg-charcoal-50 px-6">
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-charcoal-950 bg-charcoal-50 text-charcoal-800 transition-colors hover:bg-jade-500 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </button>
          </header>
          <Page
            onOpenTopic={openTopic}
            onNavigate={setActive}
            pendingTopic={pendingTopic}
            onConsumedTopic={() => setPendingTopic(null)}
          />
        </main>
      </div>
    </LibraryProvider>
  )
}

function App() {
  const { user, loading } = useAuth()

  if (loading) return <Splash />
  if (!user) return <AuthPage />

  return <AppShell />
}

export default App
