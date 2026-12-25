import { useState, type FormEvent } from 'react'
import { ArrowRight, KeyRound, Loader2, Mail } from 'lucide-react'
import { useAuth } from '@/lib/auth'

export function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await signIn(email, token)
    if (!r.ok) setError(r.error)
    setBusy(false)
  }

  const field = 'w-full rounded-2xl border border-brand-100 bg-brand-50 py-3 pl-11 pr-4 text-sm text-brand-700 outline-none transition placeholder:text-brand-400/70 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100'

  return (
    <div className="grid min-h-full lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-brand-600 p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-96 rounded-full border-[44px] border-white/5" />
        <div className="absolute -bottom-32 -left-20 size-[28rem] rounded-full bg-sun/25" />
        <img src="/museudememes/images_static/logo_footer.png" alt="#MUSEUdeMEMES" className="relative h-32 w-auto self-start" />
        <div className="relative max-w-md">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-sun">Área restrita</p>
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight">Cuidar da memória da internet também dá trabalho.</h1>
          <p className="mt-6 text-brand-100/80">Edite verbetes, ensaios e leituras, e acompanhe o ecossistema coLAB num só lugar.</p>
        </div>
        <p className="relative text-xs text-brand-200/60">Universidade Federal Fluminense · coLAB-UFF</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <form onSubmit={submit} className="animate-rise w-full max-w-sm">
          <img src="/museudememes/images_static/logo_short.png" alt="#MUSEUdeMEMES" className="mb-8 h-12 w-auto lg:hidden" />
          <h2 className="text-2xl font-bold tracking-tight text-brand-700">Entrar</h2>
          <p className="mb-8 mt-1 text-sm text-brand-400">Use seu e-mail autorizado e um token de acesso do GitHub.</p>

          <label className="mb-4 block">
            <span className="mb-1.5 block text-xs font-semibold text-brand-500">E-mail</span>
            <span className="relative block">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-brand-400" />
              <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com" className={field} />
            </span>
          </label>

          <label className="mb-2 block">
            <span className="mb-1.5 block text-xs font-semibold text-brand-500">Token de acesso pessoal (PAT)</span>
            <span className="relative block">
              <KeyRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-brand-400" />
              <input type="password" required autoComplete="current-password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" className={field} />
            </span>
          </label>
          <p className="mb-6 text-[11px] leading-relaxed text-brand-400">
            Gere um token <em>fine-grained</em> só para o repositório coLAB-UFF/museudememes, com <strong>Contents: leitura e escrita</strong>.{' '}
            <a className="font-semibold text-brand-600 underline" target="_blank" rel="noreferrer" href="https://github.com/settings/personal-access-tokens/new">Criar token</a>
          </p>

          {error && <p role="alert" className="mb-4 rounded-2xl bg-bad/10 px-4 py-3 text-sm text-bad">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <>Entrar <ArrowRight className="size-4" /></>}
          </button>
          <p className="mt-6 text-center text-[11px] text-brand-400">O token fica apenas neste navegador.</p>
        </form>
      </main>
    </div>
  )
}
