export function toDateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`
}

export function todayKey() {
  return toDateKey(new Date())
}

export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number)
  return toDateKey(new Date(y, m - 1, d + n))
}

export function currentStreak(days) {
  const set = new Set(days)
  let cursor = todayKey()
  if (!set.has(cursor)) cursor = addDays(cursor, -1)
  let count = 0
  while (set.has(cursor)) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

export function longestStreak(days) {
  const sorted = [...new Set(days)].sort()
  let best = 0
  let run = 0
  let prev = null
  for (const key of sorted) {
    run = prev && addDays(prev, 1) === key ? run + 1 : 1
    if (run > best) best = run
    prev = key
  }
  return best
}

export function streakMotivation(streak) {
  if (streak <= 0) return 'Every streak starts with one finished drawing.'
  if (streak <= 2) return 'Just getting started — keep the momentum going.'
  if (streak <= 6) return 'Building momentum. This is how habits form.'
  if (streak <= 13) return 'On a roll — stay consistent and keep it alive.'
  return "Don't break it now — you're on fire."
}
