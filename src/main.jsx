import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './auth/AuthProvider.jsx'
import { TopicsProvider } from './topics/TopicsProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <TopicsProvider>
        <App />
      </TopicsProvider>
    </AuthProvider>
  </StrictMode>,
)
