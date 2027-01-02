import { useQuery } from '@tanstack/react-query'
import { Wrench } from 'lucide-react'
import clsx from 'clsx'
import { Card, ErrorNote, Skeleton, errMsg } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { loadConfig } from '@/lib/config'
import { getLastDeploy, type GhRun } from '@/lib/github'
import { duration, timeAgo } from '@/lib/format'

function result(run: GhRun) {
  if (run.status !== 'completed') return { label: 'Publicação em andamento', tone: 'bg-warn/10 text-warn', dot: 'bg-warn animate-pulse' }
  if (run.conclusion === 'success') return { label: 'Última publicação concluída', tone: 'bg-ok/10 text-ok', dot: 'bg-ok' }
  if (run.conclusion === 'cancelled') return { label: 'Última publicação cancelada', tone: 'bg-warn/10 text-warn', dot: 'bg-warn' }
  return { label: 'Última publicação falhou', tone: 'bg-bad/10 text-bad', dot: 'bg-bad' }
}

export function MaintenanceWidget() {
  const { session } = useAuth()
  const q = useQuery({
    queryKey: ['publicacao'],
    queryFn: async () => getLastDeploy(session!.token, await loadConfig()),
    refetchInterval: 120_000,
    retry: false,
  })
  const run = q.data
  const r = run ? result(run) : null

  return (
    <Card title="Manutenção" icon={<Wrench className="size-4" />} className="[animation-delay:150ms]">
      {q.isLoading && <Skeleton className="h-16" />}
      {q.isError && <ErrorNote>{errMsg(q.error)}</ErrorNote>}
      {q.data === null && <p className="text-sm text-brand-400">Nenhuma publicação registrada.</p>}
      {run && r && (
        <>
          <p className={clsx('mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold', r.tone)}>
            <span className={clsx('size-2 rounded-full', r.dot)} />
            {r.label}
          </p>
          <p className="text-sm font-medium text-brand-700">{run.display_title}</p>
          <p className="mt-1 text-[11px] text-brand-400">
            {timeAgo(run.run_started_at)}
            {run.status === 'completed' && ` · duração ${duration((new Date(run.updated_at).getTime() - new Date(run.run_started_at).getTime()) / 1000)}`}
            {' · '}
            <a href={run.html_url} target="_blank" rel="noreferrer" className="underline hover:text-brand-600">ver registro</a>
          </p>
          {run.status === 'completed' && run.conclusion !== 'success' && (
            <p className="mt-2 text-xs text-brand-500">O site continua com a versão publicada anteriormente.</p>
          )}
        </>
      )}
    </Card>
  )
}
