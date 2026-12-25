import { Fragment } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Activity, RefreshCw } from 'lucide-react'
import clsx from 'clsx'
import { Card, ErrorNote, Skeleton, errMsg } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { apiGet, type StatusResponse } from '@/lib/api'
import { timeAgo } from '@/lib/format'

type Service = StatusResponse['services'][number]

const DOT: Record<Service['state'], string> = {
  up: 'bg-ok', degraded: 'bg-warn', down: 'bg-bad', unknown: 'bg-brand-200',
}
const LABEL: Record<Service['state'], string> = {
  up: 'Online', degraded: 'Lento', down: 'Fora do ar', unknown: 'Sem dados',
}

function HistoryBars({ s }: { s: Service }) {
  const slots = 30
  const pts = s.history.slice(-slots)
  const pad = Array.from({ length: Math.max(0, slots - pts.length) })
  return (
    <div className="flex h-5 items-end gap-[2px]" aria-hidden>
      {pad.map((_, i) => <span key={`p${i}`} className="h-full w-[3px] rounded-full bg-brand-100" />)}
      {pts.map((p) => (
        <span
          key={p.t}
          title={`${new Date(p.t).toLocaleString('pt-BR')} — ${p.up ? `${p.ms} ms` : 'fora do ar'}`}
          className={clsx('h-full w-[3px] rounded-full', !p.up ? 'bg-bad' : p.ms > 3000 ? 'bg-warn' : 'bg-ok')}
        />
      ))}
    </div>
  )
}

function Row({ s, child }: { s: Service; child?: boolean }) {
  return (
    <li className={clsx('flex items-center gap-3 py-2.5', child && 'pl-6')}>
      <span className={clsx('size-2.5 shrink-0 rounded-full', DOT[s.state], s.state === 'up' && 'shadow-[0_0_0_4px_rgba(46,158,107,0.15)]')} />
      <div className="min-w-0 flex-1">
        <a href={s.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium text-brand-700 hover:underline">
          {s.name}
        </a>
        <p className="text-[11px] text-brand-400">
          {LABEL[s.state]}{s.state !== 'unknown' && s.state !== 'down' ? ` · ${s.ms} ms` : ''}
          {s.uptime24h != null ? ` · ${s.uptime24h}% em 24 h` : ''}
        </p>
      </div>
      <div className="hidden shrink-0 sm:block"><HistoryBars s={s} /></div>
    </li>
  )
}

export function StatusWidget() {
  const { session } = useAuth()
  const q = useQuery({
    queryKey: ['status'],
    queryFn: () => apiGet<StatusResponse>('/status', session!),
    refetchInterval: 60_000,
    retry: false,
  })

  const all = q.data?.services ?? []
  const roots = all.filter((s) => !s.parent)
  const problems = all.filter((s) => s.state === 'down' || s.state === 'degraded').length

  return (
    <Card
      title="Status"
      icon={<Activity className="size-4" />}
      className="[animation-delay:120ms]"
      action={
        <button
          onClick={() => q.refetch()}
          className="rounded-full p-2 text-brand-400 transition hover:bg-brand-50 hover:text-brand-600"
          aria-label="Atualizar status"
        >
          <RefreshCw className={clsx('size-4', q.isFetching && 'animate-spin')} />
        </button>
      }
    >
      {q.isLoading && <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>}
      {q.isError && <ErrorNote>{errMsg(q.error)}</ErrorNote>}
      {q.data && (
        <>
          <p className={clsx(
            'mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold',
            problems ? 'bg-bad/10 text-bad' : 'bg-ok/10 text-ok',
          )}>
            <span className={clsx('size-2 rounded-full', problems ? 'bg-bad' : 'bg-ok')} />
            {problems ? `${problems} serviço${problems > 1 ? 's' : ''} com problema` : 'Todos os sistemas operacionais'}
          </p>
          <ul className="divide-y divide-brand-50">
            {roots.map((r) => (
              <Fragment key={r.id}>
                <Row s={r} />
                {all.filter((c) => c.parent === r.id).map((c) => <Row key={c.id} s={c} child />)}
              </Fragment>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-brand-400">Verificado {timeAgo(q.data.updated_at)}</p>
        </>
      )}
    </Card>
  )
}
