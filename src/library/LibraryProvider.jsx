import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import useAuth from '../auth/useAuth'
import { LibraryContext } from './libraryContext'

function clientId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function LibraryProvider({ children }) {
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [completedDays, setCompletedDays] = useState([])
  const [loading, setLoading] = useState(true)

  const favorites = useMemo(
    () => history.filter((e) => e.is_favorite),
    [history],
  )

  useEffect(() => {
    let active = true
    if (!user) {
      setHistory([])
      setCompletedDays([])
      setLoading(false)
      return () => {
        active = false
      }
    }

    setLoading(true)
    const maxAttempts = 3
    let attempts = 0

    const load = async () => {
      const { data: sessionData } = await supabase.auth.getSession()
      if (!active) return
      const sessionUserId = sessionData?.session?.user?.id

      if (!sessionUserId) {
        if (attempts < maxAttempts) {
          attempts += 1
          setTimeout(load, 200)
        } else {
          setHistory([])
          setCompletedDays([])
          setLoading(false)
        }
        return
      }

      const uid = user?.id ?? sessionUserId
      Promise.all([
        supabase
          .from('topic_history')
          .select('*')
          .eq('user_id', uid)
          .order('date', { ascending: false })
          .order('time', { ascending: false }),
        supabase.from('completed_days').select('date').eq('user_id', uid),
      ])
        .then(([h, c]) => {
          if (!active) return
          setHistory(h.data ?? [])
          setCompletedDays((c.data ?? []).map((r) => r.date))
          setLoading(false)
        })
        .catch((err) => {
          if (!active) return
          console.error('[library] load error:', err)
          setHistory([])
          setCompletedDays([])
          setLoading(false)
        })
    }

    load()

    return () => {
      active = false
    }
  }, [user])

  const addEntry = useCallback(
    async (entry) => {
      if (!user) return
      const row = { id: clientId(), ...entry, user_id: user.id }
      setHistory((current) => [row, ...current])
      const { data, error } = await supabase
        .from('topic_history')
        .insert({ ...entry, user_id: user.id })
        .select()
        .single()
      if (!error && data) {
        setHistory((current) => current.map((e) => (e.id === row.id ? data : e)))
      }
    },
    [user],
  )

  const removeEntry = useCallback(async (id) => {
    setHistory((current) => current.filter((e) => e.id !== id))
    await supabase.from('topic_history').delete().eq('id', id)
  }, [])

  const clearHistory = useCallback(async () => {
    setHistory([])
    if (!user) return
    await supabase.from('topic_history').delete().eq('user_id', user.id)
  }, [user])

  const setEntryNotes = useCallback(async (id, notes) => {
    setHistory((current) => current.map((e) => (e.id === id ? { ...e, notes } : e)))
    await supabase.from('topic_history').update({ notes }).eq('id', id)
  }, [])

  const toggleFavorite = useCallback(async (entry) => {
    if (!entry?.id) return
    const next = !entry.is_favorite
    setHistory((current) =>
      current.map((e) => (e.id === entry.id ? { ...e, is_favorite: next } : e)),
    )
    await supabase
      .from('topic_history')
      .update({ is_favorite: next })
      .eq('id', entry.id)
  }, [])

  const markDayComplete = useCallback(
    async (dateKey) => {
      if (!user) return
      setCompletedDays((current) =>
        current.includes(dateKey) ? current : [...current, dateKey],
      )
      await supabase
        .from('completed_days')
        .upsert({ user_id: user.id, date: dateKey }, { onConflict: 'user_id,date' })
    },
    [user],
  )

  return (
    <LibraryContext.Provider
      value={{
        history,
        favorites,
        completedDays,
        loading,
        addEntry,
        removeEntry,
        clearHistory,
        setEntryNotes,
        toggleFavorite,
        markDayComplete,
      }}
    >
      {children}
    </LibraryContext.Provider>
  )
}