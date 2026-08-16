import { useState } from 'react'
import useAuth from './auth/useAuth'
import { LibraryProvider } from './library/LibraryProvider'
import FloatingNav from './components/FloatingNav'
import HomePage from './pages/HomePage'
import HistoryPage from './pages/HistoryPage'
import FavoritesPage from './pages/FavoritesPage'
import SettingsPage from './pages/SettingsPage'
import AuthPage from './pages/AuthPage'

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
      <div className="flex h-screen flex-col overflow-hidden bg-ink-950">
        <FloatingNav active={active} onChange={setActive} onSignOut={signOut} />
        <main className="flex flex-1 flex-col overflow-y-auto">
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
