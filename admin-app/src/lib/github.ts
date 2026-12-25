import type { AppConfig } from './config'

export interface GhUser {
  id: number
  login: string
  name: string | null
  avatar_url: string
}

export interface GhCommit {
  sha: string
  html_url: string
  commit: { message: string; author: { name: string; date: string } }
  author: { login: string; avatar_url: string } | null
}

async function gh<T>(token: string, path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}) as { message?: string })
    throw new Error((body as { message?: string }).message ?? `GitHub HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const getUser = (token: string) => gh<GhUser>(token, '/user')

export async function canPush(token: string, cfg: AppConfig): Promise<boolean> {
  const repo = await gh<{ permissions?: { push?: boolean } }>(token, `/repos/${cfg.repo}`)
  return repo.permissions?.push === true
}

export const getCommits = (token: string, cfg: AppConfig, perPage = 8) =>
  gh<GhCommit[]>(token, `/repos/${cfg.repo}/commits?sha=${cfg.branch}&per_page=${perPage}`)
