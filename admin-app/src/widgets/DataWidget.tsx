import { useQuery } from '@tanstack/react-query'
import {
  Activity, BookOpen, Coffee, BookMarked, Database, FileSpreadsheet, GraduationCap, Inbox, Package, Landmark, Library, Mail, Newspaper, Quote, Users,
  type LucideIcon,
} from 'lucide-react'
import { Card, Skeleton } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { STATS_URL } from '@/lib/config'
import { apiGet, type DadosResponse, type SiteStats } from '@/lib/api'
import { num } from '@/lib/format'

interface Tile {
  label: string
  icon: LucideIcon
  value: number | null | undefined
  hint?: string
  error?: string
  loading: boolean
}

export function DataWidget() {
  const { session } = useAuth()
  const site = useQuery({
    queryKey: ['site-stats'],
    queryFn: async () => {
      const r = await fetch(`${STATS_URL}?t=${Date.now()}`, { cache: 'no-store' })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return (await r.json()) as SiteStats
    },
    refetchInterval: 300_000,
  })
  const dados = useQuery({
    queryKey: ['dados'],
    queryFn: () => apiGet<DadosResponse>('/dados', session!),
    refetchInterval: 300_000,
    retry: false,
  })

  // Só consulta o script novo: o endereço fica vazio até ele ser publicado.
  const api = site.data?.datasets_api
  const pedidos = useQuery({
    queryKey: ['pedidos-datasets', api],
    queryFn: async () => (await (await fetch(api!)).json()) as { total: number; autorizadas: number },
    enabled: !!api,
    refetchInterval: 300_000,
    retry: false,
  })

  const s = site.data?.counts
  const m = dados.data?.metrics
  const siteErr = site.isError ? 'Indisponível' : undefined
  const apiErr = dados.isError ? (dados.error as Error).message : undefined

  const tiles: Tile[] = [
    { label: 'Verbetes', icon: BookOpen, value: s?.verbetes, error: siteErr, loading: site.isLoading },
    { label: 'Análise de Conjuntura', icon: Activity, value: s?.conjuntura, error: siteErr, loading: site.isLoading },
    { label: 'Produções do coLAB', icon: GraduationCap, value: s?.producoes, error: siteErr, loading: site.isLoading },
    { label: 'Café com Meme', icon: Coffee, value: s?.packs, error: siteErr, loading: site.isLoading },
    { label: 'Ensaios e Artigos', icon: Newspaper, value: s?.ensaios, error: siteErr, loading: site.isLoading },
    { label: 'Exposições', icon: Landmark, value: s?.exposicoes, error: siteErr, loading: site.isLoading },
    { label: 'Equipe e Autores', icon: Users, value: s?.equipe, error: siteErr, loading: site.isLoading },
    { label: 'Thesaurus', icon: Library, value: s?.thesaurus, error: siteErr, loading: site.isLoading },
    { label: 'Leituras', icon: BookMarked, value: s?.leituras, error: siteErr, loading: site.isLoading },
    { label: 'Datasets da Reserva', icon: Package, value: s?.reserva, error: siteErr, loading: site.isLoading },
    {
      label: 'Solicitações de Datasets', icon: Inbox, value: pedidos.data?.total,
      hint: pedidos.data ? `${num(pedidos.data.autorizadas)} autorizadas` : undefined,
      error: siteErr ?? (site.data && !api ? 'Aguardando a publicação do script' : pedidos.isError ? 'Indisponível' : undefined),
      loading: site.isLoading || pedidos.isLoading,
    },
    { label: 'Referências Bibliográficas', icon: FileSpreadsheet, value: m?.referencias.value, error: apiErr ?? m?.referencias.error, loading: dados.isLoading },
    {
      label: 'Notícias no Clipping', icon: Quote, value: m?.clipping.value,
      hint: m?.clipping.total != null ? `de ${num(m.clipping.total)} no total` : undefined,
      error: apiErr ?? m?.clipping.error, loading: dados.isLoading,
    },
    { label: 'Usuários no Mailing', icon: Mail, value: m?.mailing.value, error: apiErr ?? m?.mailing.error, loading: dados.isLoading },
    { label: 'Datasets no CKAN', icon: Database, value: m?.datasets.value, error: apiErr ?? m?.datasets.error, loading: dados.isLoading },
  ]

  return (
    <Card title="Dados" icon={<Database className="size-4" />} className="[animation-delay:60ms]">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map(({ label, icon: Icon, value, hint, error, loading }) => (
          <div key={label} title={error} className="rounded-2xl bg-brand-50 p-4">
            <Icon className="mb-3 size-4 text-brand-400" />
            {loading ? <Skeleton className="h-8 w-16" /> : (
              <p className="text-3xl font-bold leading-none tracking-tight text-brand-700 tabular-nums">
                {error && value == null ? <span className="text-brand-200">—</span> : num(value)}
              </p>
            )}
            <p className="mt-2 text-xs font-medium leading-snug text-brand-500">{label}</p>
            {hint && <p className="text-[11px] text-brand-400">{hint}</p>}
            {error && value == null && <p className="mt-1 line-clamp-2 text-[11px] text-bad">{error}</p>}
          </div>
        ))}
      </div>
    </Card>
  )
}
