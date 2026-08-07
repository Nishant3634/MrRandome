import { useContext } from 'react'
import { LibraryContext } from './libraryContext'

export default function useLibrary() {
  const value = useContext(LibraryContext)
  if (!value) throw new Error('useLibrary must be used within a LibraryProvider')
  return value
}
