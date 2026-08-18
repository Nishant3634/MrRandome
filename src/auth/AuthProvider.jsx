import { useCallback, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [justConfirmed, setJustConfirmed] = useState(() => {
    const hash = window.location.hash
    return hash.includes('access_token') && hash.includes('type=signup')
  })
  const [recoveryActive, setRecoveryActive] = useState(false)
  const configError = !isSupabaseConfigured

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (event === 'PASSWORD_RECOVERY') setRecoveryActive(true)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return error.message
    return null
  }, [])

  const signUp = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) return error.message
    return null
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const clearJustConfirmed = useCallback(() => setJustConfirmed(false), [])
  const clearRecoveryActive = useCallback(() => setRecoveryActive(false), [])

  return (
    <AuthContext.Provider
      value={{ user, loading, configError, signIn, signUp, signOut, justConfirmed, clearJustConfirmed, recoveryActive, clearRecoveryActive }}
    >
      {children}
    </AuthContext.Provider>
  )
}
