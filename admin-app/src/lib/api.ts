import { loadConfig } from './config'
import type { Session } from './auth'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function apiGet<T>(path: string, session: Session): Promise<T> {
  const cfg = await loadConfig()
  if (!cfg.apiBase || cfg.apiBase.includes('SEU-SUBDOMINIO')) {
    throw new ApiError('API do dashboard ainda não configurada (admin-app/public/config.json).', 0)
  }
  const res = await fetch(`${cfg.apiBase}${path}`, {
    headers: { Authorization: `Bearer ${session.token}`, 'X-Admin-Email': session.email },
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError((body as { error?: string }).error ?? `HTTP ${res.status}`, res.status)
  return body as T
}

export interface StatusResponse {
  updated_at: number
  services: {
    id: string
    name: string
    url: string
    parent: string | null
    state: 'up' | 'degraded' | 'down' | 'unknown'
    code: number
    ms: number
    uptime24h: number | null
    history: { t: number; up: boolean; ms: number }[]
  }[]
}

export interface StatsResponse {
  period: string
  targets: {
    label: string
    site_id: string
    aggregate: { visitors: number; pageviews: number; bounce_rate: number; visit_duration: number } | null
    timeseries: { date: string; visitors: number; pageviews: number }[]
    top_pages: { page: string; visitors: number; pageviews: number }[]
    error?: string
  }[]
}

export interface DadosResponse {
  updated_at: number
  metrics: Record<'referencias' | 'clipping' | 'mailing' | 'datasets', { value: number | null; total?: number; error?: string }>
}

export interface SiteStats {
  generated_at: string
  datasets_api?: string
  datasets?: string[]
  counts: Record<'verbetes' | 'conjuntura' | 'producoes' | 'packs' | 'ensaios' | 'exposicoes' | 'equipe' | 'thesaurus' | 'leituras' | 'reserva', number>
}
