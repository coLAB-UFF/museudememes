import { DataWidget } from '@/widgets/DataWidget'
import { RecentUpdates } from '@/widgets/RecentUpdates'
import { StatsWidget } from '@/widgets/StatsWidget'
import { StatusWidget } from '@/widgets/StatusWidget'

export function Dashboard() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="lg:col-span-3"><DataWidget /></div>
      <div className="lg:col-span-2"><StatusWidget /></div>
      <RecentUpdates />
      <div className="lg:col-span-3"><StatsWidget /></div>
    </div>
  )
}
