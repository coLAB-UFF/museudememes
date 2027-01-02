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

export interface RepoFile { text: string; sha: string }

const fromB64 = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)))
const toB64 = (text: string) => {
  let bin = ''
  new TextEncoder().encode(text).forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin)
}

export async function getRepoFile(token: string, cfg: AppConfig, path: string): Promise<RepoFile> {
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}/contents/${path}?ref=${cfg.branch}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { message?: string }).message ?? `GitHub HTTP ${res.status}`)
  const j = (await res.json()) as { content: string; sha: string }
  return { text: fromB64(j.content), sha: j.sha }
}

export async function putRepoFile(token: string, cfg: AppConfig, path: string, text: string, sha: string, message: string) {
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}/contents/${path}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
    body: JSON.stringify({ message, content: toB64(text), sha, branch: cfg.branch }),
  })
  if (!res.ok) {
    const msg = ((await res.json().catch(() => ({}))) as { message?: string }).message
    if (res.status === 409 || res.status === 422) throw new Error('O arquivo foi alterado por outra pessoa. Recarregue a página e tente de novo.')
    if (res.status === 403 || res.status === 404) throw new Error('Seu token não tem permissão de escrita no repositório (Contents: leitura e escrita).')
    throw new Error(msg ?? `GitHub HTTP ${res.status}`)
  }
}

// Dados públicos: se o token não tiver a permissão, tenta sem ele.
const ghPublic = <T>(token: string, path: string) =>
  gh<T>(token, path).catch(async () => {
    const res = await fetch(`https://api.github.com${path}`)
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`)
    return (await res.json()) as T
  })

/** Tamanho do repositório (histórico incluído), em bytes. O GitHub recalcula periodicamente. */
export const getRepoBytes = async (token: string, cfg: AppConfig) =>
  (await ghPublic<{ size: number }>(token, `/repos/${cfg.repo}`)).size * 1024

/** Tamanho do último pacote enviado ao GitHub Pages, em bytes (null se já expirou). */
export const getSiteBytes = async (token: string, cfg: AppConfig) =>
  (await ghPublic<{ artifacts: { size_in_bytes: number }[] }>(token, `/repos/${cfg.repo}/actions/artifacts?name=github-pages&per_page=1`))
    .artifacts[0]?.size_in_bytes ?? null

export interface GhRun {
  html_url: string
  status: string
  conclusion: string | null
  display_title: string
  run_started_at: string
  updated_at: string
}

/** Última execução do fluxo de publicação do site (deploy.yml). */
export const getLastDeploy = async (token: string, cfg: AppConfig) =>
  (await ghPublic<{ workflow_runs: GhRun[] }>(token, `/repos/${cfg.repo}/actions/workflows/deploy.yml/runs?branch=${cfg.branch}&per_page=1`))
    .workflow_runs[0] ?? null
