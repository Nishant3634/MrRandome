export const GENRES = [
  { id: 'all', label: 'All' },
  { id: 'psychology', label: 'Psychology' },
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'mathematics', label: 'Mathematics' },
  { id: 'physics', label: 'Physics' },
  { id: 'people', label: 'People' },
  { id: 'biology', label: 'Biology' },
  { id: 'history', label: 'History' },
  { id: 'technology', label: 'Technology & AI' },
  { id: 'economics', label: 'Economics' },
  { id: 'astronomy', label: 'Astronomy & Space' },
  { id: 'neuroscience', label: 'Neuroscience' },
]

export const GENRE_TINTS = {
  all: '#0f8577',
  psychology: '#8a7ab8',
  philosophy: '#c0a05a',
  mathematics: '#5a8fd0',
  physics: '#3f9db8',
  people: '#c0775f',
  biology: '#5fa06a',
  history: '#b08350',
  technology: '#7a8fc0',
  economics: '#8fa85f',
  astronomy: '#6f74c0',
  neuroscience: '#b06aa0',
}

export function genreLabel(id) {
  return GENRES.find((g) => g.id === id)?.label ?? id
}

export function genreTint(id) {
  return GENRE_TINTS[id] ?? GENRE_TINTS.all
}

export function withAlpha(hex, alpha) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
