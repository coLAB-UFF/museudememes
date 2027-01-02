import { DataWidget } from '@/widgets/DataWidget'
import { MaintenanceWidget } from '@/widgets/MaintenanceWidget'
import { RecentUpdates } from '@/widgets/RecentUpdates'
import { StatsWidget } from '@/widgets/StatsWidget'
import { StatusWidget } from '@/widgets/StatusWidget'
import { StorageWidget } from '@/widgets/StorageWidget'

export function Dashboard() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="lg:col-span-3"><DataWidget /></div>
      <div className="lg:col-span-3"><StatsWidget /></div>
      <div className="lg:col-span-3"><StorageWidget /></div>
      <div className="flex flex-col gap-5 lg:col-span-2">
        <StatusWidget />
        <MaintenanceWidget />
      </div>
      <RecentUpdates />
    </div>
  )
}
