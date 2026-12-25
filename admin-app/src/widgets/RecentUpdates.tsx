import { useQuery } from '@tanstack/react-query'
import { GitCommitHorizontal } from 'lucide-react'
import { Card, ErrorNote, Skeleton, errMsg } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { loadConfig } from '@/lib/config'
import { getCommits } from '@/lib/github'
import { timeAgo } from '@/lib/format'

export function RecentUpdates() {
  const { session } = useAuth()
  const q = useQuery({
    queryKey: ['commits'],
    queryFn: async () => getCommits(session!.token, await loadConfig(), 8),
    refetchInterval: 120_000,
  })

  return (
    <Card title="Atualizações Recentes" icon={<GitCommitHorizontal className="size-4" />} className="[animation-delay:240ms]">
      {q.isLoading && <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>}
      {q.isError && <ErrorNote>{errMsg(q.error)}</ErrorNote>}
      <ul className="-my-2 divide-y divide-brand-50">
        {q.data?.map((c) => (
          <li key={c.sha} className="py-3">
            <a href={c.html_url} target="_blank" rel="noreferrer" className="group flex gap-3">
              {c.author?.avatar_url
                ? <img src={c.author.avatar_url} alt="" className="size-8 shrink-0 rounded-full" />
                : <span className="size-8 shrink-0 rounded-full bg-brand-100" />}
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-medium text-brand-700 group-hover:underline">
                  {c.commit.message.split('\n')[0]}
                </span>
                <span className="text-xs text-brand-400">
                  {c.commit.author.name} · {timeAgo(c.commit.author.date)}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  )
}
