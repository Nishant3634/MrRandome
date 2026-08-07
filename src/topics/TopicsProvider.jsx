import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import localTopics from '../topics'
import { TopicsContext } from './topicsContext'

function buildFromRows(rows) {
  const result = {}
  for (const row of rows) {
    if (!result[row.genre]) result[row.genre] = []
    if (!result[row.genre].includes(row.title)) result[row.genre].push(row.title)
  }
  return result
}

export function TopicsProvider({ children }) {
  const [topics, setTopics] = useState(localTopics)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true
    supabase
      .from('topics')
      .select('genre, title')
      .order('created_at', { ascending: true })
      .then(({ data, error: err }) => {
        if (!active) return
        if (err) {
          setError(err.message)
          setTopics(localTopics)
        } else if (data && data.length > 0) {
          setTopics(buildFromRows(data))
        }
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <TopicsContext.Provider value={{ topics, loading, error }}>
      {children}
    </TopicsContext.Provider>
  )
}
