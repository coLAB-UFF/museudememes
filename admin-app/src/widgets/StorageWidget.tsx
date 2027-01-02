import { useQuery } from '@tanstack/react-query'
import { HardDrive } from 'lucide-react'
import clsx from 'clsx'
import { Card, ErrorNote, Skeleton, errMsg } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { loadConfig } from '@/lib/config'
import { getRepoBytes, getSiteBytes } from '@/lib/github'
import { num } from '@/lib/format'

// Referência do GitHub: 1 GB para o site publicado (limite) e para o repositório (recomendado).
const GB = 1_000_000_000

function Meter({ label, bytes, limitLabel }: { label: string; bytes: number | null; limitLabel: string }) {
  const pct = bytes == null ? 0 : Math.round((bytes / GB) * 100)
  const tone = pct >= 90 ? 'bg-bad' : pct >= 75 ? 'bg-warn' : 'bg-ok'
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-brand-700">{label}</p>
        <p className="text-sm font-bold text-brand-700 tabular-nums">{bytes == null ? '—' : `${num(Math.round(bytes / 1e6))} MB`}</p>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-100">
        <div className={clsx('h-full rounded-full', tone)} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <p className="mt-1 text-[11px] text-brand-400">{bytes == null ? 'Sem publicação recente para medir' : `${pct}% de ${limitLabel}`}</p>
    </div>
  )
}

export function StorageWidget() {
  const { session } = useAuth()
  const q = useQuery({
    queryKey: ['armazenamento'],
    queryFn: async () => {
      const cfg = await loadConfig()
      const [repo, site] = await Promise.all([getRepoBytes(session!.token, cfg), getSiteBytes(session!.token, cfg)])
      return { repo, site }
    },
    refetchInterval: 300_000,
    retry: false,
  })

  return (
    <Card title="Armazenamento" icon={<HardDrive className="size-4" />} className="[animation-delay:180ms]">
      {q.isLoading && <div className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-10" /></div>}
      {q.isError && <ErrorNote>{errMsg(q.error)}</ErrorNote>}
      {q.data && (
        <div className="space-y-4">
          <Meter label="Repositório no GitHub (com histórico)" bytes={q.data.repo} limitLabel="1 GB recomendado" />
          <Meter label="Site publicado" bytes={q.data.site} limitLabel="1 GB, o limite do GitHub Pages" />
        </div>
      )}
    </Card>
  )
}
