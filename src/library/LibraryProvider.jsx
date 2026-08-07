import { useCallback, useEffect, useState } from 'react'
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
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [completedDays, setCompletedDays] = useState(() => {
    try {
      const raw = localStorage.getItem('completedDays')
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('completedDays', JSON.stringify(completedDays))
    } catch {
      // storage unavailable — keep streak in memory only
    }
  }, [completedDays])

  useEffect(() => {
    let active = true
    if (!user) {
      setHistory([])
      setFavorites([])
      setLoading(false)
      return () => {
        active = false
      }
    }

    setLoading(true)
    Promise.all([
      supabase.from('history').select('*').order('created_at', { ascending: false }),
      supabase.from('favorites').select('*').order('created_at', { ascending: false }),
    ])
      .then(([h, f]) => {
        if (!active) return
        setHistory(h.data ?? [])
        setFavorites(f.data ?? [])
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setHistory([])
        setFavorites([])
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user])

  const addEntry = useCallback(
    async (entry) => {
      if (!user) return
      const row = { ...entry, id: clientId(), user_id: user.id }
      setHistory((current) => [row, ...current])
      const { data, error } = await supabase
        .from('history')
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
    await supabase.from('history').delete().eq('id', id)
  }, [])

  const clearHistory = useCallback(async () => {
    setHistory([])
    if (!user) return
    await supabase.from('history').delete().eq('user_id', user.id)
  }, [user])

  const setEntryFeeling = useCallback(async (id, feeling) => {
    setHistory((current) => current.map((e) => (e.id === id ? { ...e, feeling } : e)))
    await supabase.from('history').update({ feeling }).eq('id', id)
  }, [])

  const toggleFavorite = useCallback(
    async (entry) => {
      if (!user) return
      const exists = favorites.some((e) => e.title === entry.title)
      if (exists) {
        setFavorites((current) => current.filter((e) => e.title !== entry.title))
        await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('title', entry.title)
      } else {
        const row = {
          id: clientId(),
          title: entry.title,
          genre: entry.genre,
          date: entry.date,
          time: entry.time,
          user_id: user.id,
        }
        setFavorites((current) => [row, ...current])
        const { error } = await supabase.from('favorites').insert(row)
        if (error) {
          setFavorites((current) => current.filter((e) => e !== row))
        }
      }
    },
    [favorites, user],
  )

  const isFavorite = useCallback(
    (title) => favorites.some((e) => e.title === title),
    [favorites],
  )

  const markDayComplete = useCallback((dateKey) => {
    setCompletedDays((current) =>
      current.includes(dateKey) ? current : [...current, dateKey],
    )
  }, [])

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
        setEntryFeeling,
        toggleFavorite,
        isFavorite,
        markDayComplete,
      }}
    >
      {children}
    </LibraryContext.Provider>
  )
}
