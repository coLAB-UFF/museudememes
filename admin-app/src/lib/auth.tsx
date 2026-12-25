import { createContext, useContext, useState, type ReactNode } from 'react'
import { ADMINS_URL, loadConfig } from './config'
import { canPush, getUser } from './github'

const SESSION_KEY = 'museudememes_session'
const SVELTIA_KEY = 'sveltia-cms.user'

export interface Session {
  email: string
  token: string
  login: string
  githubId: number
  name: string
  avatarUrl: string
}

interface AuthCtx {
  session: Session | null
  signIn: (email: string, token: string) => Promise<{ ok: true } | { ok: false; error: string }>
  signOut: () => void
}

const Ctx = createContext<AuthCtx | null>(null)

function readSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as Session | null
    return s?.token && s.email ? s : null
  } catch {
    return null
  }
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)

  async function signIn(rawEmail: string, rawToken: string) {
    const email = rawEmail.trim().toLowerCase()
    const token = rawToken.trim()
    if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false as const, error: 'Informe um e-mail válido.' }
    if (!token) return { ok: false as const, error: 'Informe o token de acesso (PAT).' }

    try {
      const cfg = await loadConfig()

      const admins = await fetch(ADMINS_URL, { cache: 'no-store' })
        .then((r) => (r.ok ? (r.json() as Promise<{ emails_sha256?: string[] }>) : null))
        .catch(() => null)
      if (admins) {
        const allowed = (admins.emails_sha256 ?? []).map((h) => h.toLowerCase())
        if (!allowed.includes(await sha256Hex(email))) {
          return { ok: false as const, error: 'Este e-mail não está autorizado a acessar a área restrita.' }
        }
      } else if (!import.meta.env.DEV) {
        return { ok: false as const, error: 'Não foi possível verificar a lista de e-mails autorizados. Tente novamente.' }
      }

      const user = await getUser(token).catch(() => null)
      if (!user) return { ok: false as const, error: 'Token inválido ou expirado.' }
      if (!(await canPush(token, cfg).catch(() => false))) {
        return { ok: false as const, error: `O token não tem permissão de escrita em ${cfg.repo}.` }
      }

      const next: Session = {
        email,
        token,
        login: user.login,
        githubId: user.id,
        name: user.name ?? user.login,
        avatarUrl: user.avatar_url,
      }
      localStorage.setItem(SESSION_KEY, JSON.stringify(next))
      setSession(next)
      return { ok: true as const }
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Falha ao autenticar.' }
    }
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(SVELTIA_KEY)
    setSession(null)
  }

  return <Ctx.Provider value={{ session, signIn, signOut }}>{children}</Ctx.Provider>
}

export function useAuth(): AuthCtx {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth fora do AuthProvider')
  return v
}
