import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart3 } from 'lucide-react'
import clsx from 'clsx'
import { Card, ErrorNote, Skeleton, errMsg } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { apiGet, type StatsResponse } from '@/lib/api'
import { duration, num } from '@/lib/format'

const PERIODS = [
  { id: '7d', label: '7 dias' },
  { id: '30d', label: '30 dias' },
  { id: '6mo', label: '6 meses' },
  { id: '12mo', label: '12 meses' },
]

function Bars({ data }: { data: { date: string; visitors: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.visitors))
  const w = 100 / Math.max(1, data.length)
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-24 w-full" role="img" aria-label="Visitantes por dia">
      {data.map((d, i) => {
        const h = Math.max(1, (d.visitors / max) * 30)
        return (
          <rect key={d.date} x={i * w + w * 0.15} y={32 - h} width={w * 0.7} height={h} rx={0.6} className="fill-brand-600">
            <title>{`${d.date}: ${d.visitors} visitantes`}</title>
          </rect>
        )
      })}
    </svg>
  )
}

export function StatsWidget() {
  const { session } = useAuth()
  const [period, setPeriod] = useState('30d')
  const [active, setActive] = useState(0)
  const q = useQuery({
    queryKey: ['stats', period],
    queryFn: () => apiGet<StatsResponse>(`/stats?period=${period}`, session!),
    refetchInterval: 300_000,
    retry: false,
  })
  const t = q.data?.targets[Math.min(active, (q.data?.targets.length ?? 1) - 1)]

  const kpis = t?.aggregate && [
    { label: 'Visitantes', value: num(t.aggregate.visitors) },
    { label: 'Visualizações', value: num(t.aggregate.pageviews) },
    { label: 'Rejeição', value: `${Math.round(t.aggregate.bounce_rate)}%` },
    { label: 'Duração média', value: duration(t.aggregate.visit_duration) },
  ]

  return (
    <Card
      title="Estatísticas"
      icon={<BarChart3 className="size-4" />}
      className="[animation-delay:180ms]"
      action={
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-xl border border-brand-100 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 outline-none focus:ring-2 focus:ring-brand-200"
          aria-label="Período"
        >
          {PERIODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      }
    >
      {q.isError && <ErrorNote>{errMsg(q.error)}</ErrorNote>}
      {q.isLoading && <Skeleton className="h-64" />}
      {q.data && (
        <>
          <div className="mb-5 flex flex-wrap gap-2">
            {q.data.targets.map((x, i) => (
              <button
                key={x.label}
                onClick={() => setActive(i)}
                className={clsx(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                  i === active ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-500 hover:bg-brand-100',
                )}
              >
                {x.label}
              </button>
            ))}
          </div>

          {t?.error && <ErrorNote>{t.error}</ErrorNote>}
          {kpis && (
            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {kpis.map((k) => (
                <div key={k.label} className="rounded-2xl bg-brand-50 p-4">
                  <p className="text-2xl font-bold tracking-tight text-brand-700 tabular-nums">{k.value}</p>
                  <p className="mt-1 text-xs font-medium text-brand-500">{k.label}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-5">
            <div className="md:col-span-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-400">Visitantes por dia</p>
              {t?.timeseries.length ? <Bars data={t.timeseries} /> : <p className="text-sm text-brand-400">Sem dados no período.</p>}
            </div>
            <div className="md:col-span-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-400">Páginas mais vistas</p>
              <ol className="space-y-2">
                {t?.top_pages.map((p) => (
                  <li key={p.page} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate text-brand-600" title={p.page}>{p.page}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-brand-700">{num(p.visitors)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </>
      )}
    </Card>
  )
}
