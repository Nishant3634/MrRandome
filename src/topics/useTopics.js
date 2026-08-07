import { useContext } from 'react'
import { TopicsContext } from './topicsContext'

export default function useTopics() {
  const value = useContext(TopicsContext)
  if (!value) throw new Error('useTopics must be used within a TopicsProvider')
  return value
}
