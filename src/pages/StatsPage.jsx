import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import useLibrary from '../library/useLibrary'
import { GENRE_TINTS, genreLabel } from '../genresData'
import { addDays, currentStreak, longestStreak, todayKey, toDateKey } from '../streak/streak'
import useTilt from '../hooks/useTilt'

const ORANGE = '#de5d14'
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function genreTint(id) {
  return GENRE_TINTS[id] ?? ORANGE
}

function mondayOf(d) {
  const copy = new Date(d)
  const diff = (copy.getDay() + 6) % 7
  copy.setDate(copy.getDate() - diff)
  return copy
}

// Normalize an entry's recorded day to a local "YYYY-MM-DD" key so the chart
// can match it against the 30-day window regardless of how the row stores its
// date (bare date string, ISO/timestamp, or a missing field falling back to
// the row's created_at). Entries that can't be dated are ignored.
function normalizeDateKey(h) {
  const raw = h?.date ?? h?.created_at
  if (!raw) return null
  const s = String(raw)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  const t = new Date(s)
  return Number.isNaN(t.getTime()) ? null : toDateKey(t)
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const item = payload[0]
  const title = item.payload?.label ?? item.name
  const extra = item.payload?.percentLabel
  return (
    <div className="rounded-xl border-2 border-charcoal-950 bg-charcoal-50 px-3 py-2 shadow-[3px_3px_0_0_rgba(23,19,16,1)]">
      <p className="font-display text-xs font-bold uppercase tracking-wider text-charcoal-950">
        {title}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-jade-600">
        {item.value}
        {extra ? <span className="ml-1 font-medium text-charcoal-500">{extra}</span> : null}
      </p>
    </div>
  )
}

export function GenreDonutCard({ history }) {
  const total = history.length
  const countByGenre = {}
  for (const h of history) {
    const id = h.genre ?? 'all'
    countByGenre[id] = (countByGenre[id] ?? 0) + 1
  }
  const genreData = Object.entries(countByGenre)
    .map(([id, count]) => {
      const percent = (count / total) * 100
      return {
        id,
        name: genreLabel(id),
        count,
        tint: genreTint(id),
        percentLabel: `${Math.round(percent)}%`,
      }
    })
    .sort((a, b) => b.count - a.count)

  const tilt = useTilt()

  return (
    <div
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="card-tilt flex h-full flex-col rounded-[22px] border-2 border-charcoal-950 bg-charcoal-50 p-5 shadow-card hover:border-jade-400 hover:shadow-card-glow"
    >
      <h2 className="font-display text-sm font-bold uppercase tracking-widest text-charcoal-500">
        Genre breakdown
      </h2>
      <div className="mt-3 flex-1">
        {total === 0 ? (
          <p className="py-14 text-center text-sm text-charcoal-500">No data yet.</p>
        ) : (
          <>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genreData}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={84}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {genreData.map((g) => (
                      <Cell key={g.id} fill={g.tint} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {genreData.map((g) => (
                <li key={g.id} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: g.tint }} />
                  <span className="font-medium text-charcoal-700">{g.name}</span>
                  <span className="text-charcoal-500">
                    {g.count} · {g.percentLabel}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

export function ActivityLineCard({ history }) {
  const today = todayKey()
  const lineData = Array.from({ length: 30 }, (_, i) => {
    const key = addDays(today, i - 29)
    const dt = new Date(`${key}T00:00:00`)
    return {
      key,
      label: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      count: 0,
    }
  })
  const countByDate = {}
  for (const h of history) {
    const key = normalizeDateKey(h)
    if (key) countByDate[key] = (countByDate[key] ?? 0) + 1
  }
  for (const day of lineData) day.count = countByDate[day.key] ?? 0
  const total = lineData.reduce((sum, d) => sum + d.count, 0)

  if (import.meta.env.DEV) {
    console.log(`[ActivityLineCard] 30-day range ending today (${today})`)
    console.log(
      '[ActivityLineCard] dataset:',
      lineData.map((d) => `${d.key} (${d.label}): ${d.count}`).join(' | '),
    )
  }

  const tilt = useTilt()

  return (
    <div
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="card-tilt flex h-full w-full flex-col rounded-[24px] border-2 border-charcoal-950 bg-charcoal-50 p-5 shadow-card hover:border-jade-400 hover:shadow-card-glow"
    >
      <h2 className="font-display text-sm font-bold uppercase tracking-widest text-charcoal-500">
        Activity — last 30 days
      </h2>
      <div className="mt-3 flex-1">
        {total === 0 ? (
          <p className="py-14 text-center text-sm text-charcoal-500">No data yet.</p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lineData} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={ORANGE} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={ORANGE} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,19,16,0.12)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#7a5c3e', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                  minTickGap={20}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#7a5c3e', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ stroke: 'rgba(23,19,16,0.2)', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke={ORANGE}
                  strokeWidth={2.5}
                  fill="url(#activityFill)"
                  dot={false}
                  activeDot={{ r: 4, fill: ORANGE, stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }) {
  return (
    <div className="rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-4">
      <p className="font-display text-xs font-bold uppercase tracking-widest text-charcoal-500">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl font-bold leading-none text-charcoal-950">
        {value}
      </p>
      {sub ? <p className="mt-1.5 text-xs text-charcoal-600">{sub}</p> : null}
    </div>
  )
}

export default function StatsPage({ onNavigate }) {
  const { history, completedDays, favorites } = useLibrary()

  if (history.length === 0) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-charcoal-950 bg-jade-500 text-3xl font-bold text-white">
          ✎
        </span>
        <div>
          <h1 className="font-display text-3xl uppercase tracking-wide text-charcoal-950">
            Nothing to show yet — draw a few topics first
          </h1>
          <p className="mt-2 text-sm text-charcoal-600">
            Your stats will fill in as you explore.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate?.('home')}
          className="rounded-full border-2 border-charcoal-950 bg-jade-500 px-6 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0_0_rgba(23,19,16,1)] transition-all hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgba(23,19,16,1)] active:translate-y-1 active:shadow-none"
        >
          Go draw something
        </button>
      </section>
    )
  }

  const current = currentStreak(completedDays)
  const longest = longestStreak(completedDays)

  const thisStart = toDateKey(mondayOf(new Date()))
  const thisEnd = addDays(thisStart, 6)
  const lastStart = addDays(thisStart, -7)
  const lastEnd = addDays(thisStart, -1)
  const inRange = (d, a, b) => d >= a && d <= b
  const thisWeek = history.filter((h) => h.date && inRange(h.date, thisStart, thisEnd)).length
  const lastWeek = history.filter((h) => h.date && inRange(h.date, lastStart, lastEnd)).length
  const weekDiff = thisWeek - lastWeek

  const total = history.length

  const dayCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }
  for (const key of completedDays) {
    dayCounts[new Date(`${key}T00:00:00`).getDay()] += 1
  }
  const rankedDays = [1, 2, 3, 4, 5, 6, 0]
    .map((wd) => ({ wd, label: DAY_LABELS[wd], count: dayCounts[wd] }))
    .sort((a, b) => b.count - a.count || a.wd - b.wd)
  const maxDayCount = Math.max(...rankedDays.map((d) => d.count), 1)

  return (
    <section className="mx-auto w-full max-w-5xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-3xl uppercase tracking-wide text-charcoal-950">
          Stats
        </h1>
        <p className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-600">
          {total} topic{total === 1 ? '' : 's'} explored
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Topics explored" value={total} />
        <StatCard label="Current streak" value={current} sub={`Longest: ${longest} days`} />
        <StatCard label="Favorites" value={favorites.length} />

        <div className="rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-4">
          <p className="font-display text-xs font-bold uppercase tracking-widest text-charcoal-500">
            This week vs last
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-display text-3xl font-bold leading-none text-charcoal-950">
              {thisWeek}
            </span>
            <span className="text-xs text-charcoal-600">this week</span>
            <span className="ml-auto font-display text-sm font-bold text-charcoal-700">
              / {lastWeek}
            </span>
            <span className="text-xs text-charcoal-500">last</span>
          </div>
          <p
            className={`mt-2 flex items-center gap-1 font-display text-xs font-bold uppercase tracking-wider ${
              weekDiff > 0
                ? 'text-jade-600'
                : weekDiff < 0
                  ? 'text-ember-600'
                  : 'text-charcoal-500'
            }`}
          >
            <span aria-hidden="true">{weekDiff > 0 ? '▲' : weekDiff < 0 ? '▼' : '—'}</span>
            {weekDiff > 0 ? 'up from last week' : weekDiff < 0 ? 'down from last week' : 'same as last week'}
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GenreDonutCard history={history} />
        <ActivityLineCard history={history} />
      </div>

      <section className="mt-8">
        <h2 className="font-display text-sm font-bold uppercase tracking-widest text-charcoal-500">
          Most active day
        </h2>
        <div className="mt-3 rounded-2xl border-2 border-charcoal-950 bg-charcoal-100 p-5">
          {rankedDays.map((d) => (
            <div key={d.wd} className="flex items-center gap-3 py-1.5">
              <span className="w-9 font-display text-sm font-bold uppercase text-charcoal-800">
                {d.label}
              </span>
              <div className="h-4 flex-1 overflow-hidden rounded-full bg-charcoal-50">
                <div
                  className={`h-full rounded-full ${d.count === maxDayCount && maxDayCount > 1 ? 'bg-jade-600' : 'bg-jade-500'}`}
                  style={{ width: `${(d.count / maxDayCount) * 100}%` }}
                />
              </div>
              <span className="w-8 text-right font-display text-sm font-bold text-charcoal-950">
                {d.count}
              </span>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}
