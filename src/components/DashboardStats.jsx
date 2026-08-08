import { GenreDonutCard, ActivityLineCard } from '../pages/StatsPage'

export default function DashboardStats({ history, calendar }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
      <GenreDonutCard history={history} />
      {calendar}
      <div className="w-full lg:col-span-2">
        <ActivityLineCard history={history} />
      </div>
    </div>
  )
}
