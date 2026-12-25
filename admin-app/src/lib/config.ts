export interface AppConfig {
  apiBase: string
  repo: string
  branch: string
}

const FALLBACK: AppConfig = { apiBase: '', repo: 'coLAB-UFF/museudememes', branch: 'master' }

let cached: AppConfig | null = null

export async function loadConfig(): Promise<AppConfig> {
  if (cached) return cached
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}config.json`, { cache: 'no-store' })
    if (res.ok) cached = { ...FALLBACK, ...(await res.json()) }
  } catch {
    // usa o fallback
  }
  cached ??= FALLBACK
  return cached
}

export const SITE_BASE = '/museudememes'
export const EDITOR_URL = `${SITE_BASE}/admin/editor/`
export const ADMINS_URL = `${SITE_BASE}/admin/data/admins.json`
export const STATS_URL = `${SITE_BASE}/admin/data/site-stats.json`
