import { useState, type ReactNode } from 'react'
import clsx from 'clsx'
import {
  Activity, BookMarked, BookOpen, Coffee, Database, MessageSquareReply, ExternalLink, GraduationCap, FileText, Landmark, LayoutDashboard, Library, LogOut, Menu, Newspaper, ShieldCheck, Users, X,
  type LucideIcon,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { EDITOR_URL } from '@/lib/config'

const CONTENT: { name: string; label: string; icon: LucideIcon }[] = [
  { name: 'pages', label: 'Páginas Estáticas', icon: FileText },
  { name: 'memes', label: 'Verbetes', icon: BookOpen },
  { name: 'conjuntura', label: 'Análise de Conjuntura', icon: Activity },
  { name: 'producoes', label: 'Produções do coLAB', icon: GraduationCap },
  { name: 'packs', label: 'Café com Meme', icon: Coffee },
  { name: 'posts', label: 'Ensaios e Artigos', icon: Newspaper },
  { name: 'exhibitions', label: 'Exposições', icon: Landmark },
  { name: 'equipe', label: 'Equipe e Autores', icon: Users },
  { name: 'thesaurus', label: 'Thesaurus', icon: Library },
  { name: 'leituras', label: 'Leituras', icon: BookMarked },
  { name: 'datasets', label: 'Datasets', icon: Database },
]

const ECOSYSTEM = [
  { host: 'stats.colab.meme', label: 'Estatísticas' },
  { host: 'cloud.colab.meme', label: 'Nuvem' },
  { host: 'newsletter.colab.meme', label: 'Newsletter' },
  { host: 'todo.colab.meme', label: 'Tarefas' },
  { host: 'datasets.colab.meme', label: 'Dados abertos' },
  { host: 'analise.colab.meme', label: 'Análise' },
]

const sheet = (id: string) => `https://docs.google.com/spreadsheets/d/${id}/edit`
const SHEETS = [
  { label: 'Referências Bibliográficas', sub: 'coLAB Biblio', href: sheet('1hBXejeFBPMGAhKx028zAgcgTje5ln35l75npiI7Mfjs') },
  { label: 'Clipping', sub: 'coLAB Clipping', href: sheet('1qzCZkxj9AeJ8LKt5xJp_snYqXixoq93jK2trl3Xnj6Q') },
  { label: 'Mailing', sub: 'coLAB Mailing', href: sheet('1YBVyShWdkpYJ_YCHlJXgkY-jjDtHydx3W5z_Am4k87Q') },
  { label: 'Solicitações de Datasets', sub: 'Reserva Técnica', href: sheet('10ypGHrM6i-VV5MSihsportd94JRy4Ba0HyWJfPR9v4Q') },
]

// Abre o editor em tela cheia com um fade, para dar a sensação de um único app.
function openEditor(collection: string) {
  document.body.classList.add('leaving')
  window.setTimeout(() => { window.location.href = `${EDITOR_URL}#/collections/${collection}` }, 170)
}

const navItem = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
    isActive ? 'bg-white/12 font-semibold text-white' : 'text-brand-100 hover:bg-white/10 hover:text-white',
  )

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-2">
      <div>
        <NavLink to="/" end onClick={onNavigate} className={navItem}>
          <LayoutDashboard className="size-4" /> Dashboard
        </NavLink>
      </div>

      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-200/70">Conteúdo</p>
        <ul className="space-y-0.5">
          {CONTENT.map(({ name, label, icon: Icon }) => (
            <li key={name}>
              <button
                onClick={() => openEditor(name)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-brand-100 transition hover:bg-white/10 hover:text-white"
              >
                <Icon className="size-4 opacity-80" /> {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-200/70">Ferramentas</p>
        <NavLink to="/respostas" onClick={onNavigate} className={navItem}>
          <MessageSquareReply className="size-4 opacity-80" /> Respostas Rápidas
        </NavLink>
      </div>

      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-200/70">Planilhas coLAB</p>
        <ul className="space-y-0.5">
          {SHEETS.map((e) => (
            <li key={e.href}>
              <a
                href={e.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl px-3 py-2 text-sm text-brand-100 transition hover:bg-white/10 hover:text-white"
              >
                <span>
                  {e.label}
                  <span className="block text-[11px] text-brand-200/60">{e.sub}</span>
                </span>
                <ExternalLink className="size-3.5 opacity-0 transition group-hover:opacity-70" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-200/70">Ecossistema coLAB</p>
        <ul className="space-y-0.5">
          {ECOSYSTEM.map((e) => (
            <li key={e.host}>
              <a
                href={`https://${e.host}`}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl px-3 py-2 text-sm text-brand-100 transition hover:bg-white/10 hover:text-white"
              >
                <span>
                  {e.label}
                  <span className="block text-[11px] text-brand-200/60">{e.host}</span>
                </span>
                <ExternalLink className="size-3.5 opacity-0 transition group-hover:opacity-70" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-200/70">Configurações</p>
        <NavLink to="/acesso" onClick={onNavigate} className={navItem}>
          <ShieldCheck className="size-4 opacity-80" /> Acesso ao dashboard
        </NavLink>
      </div>
    </nav>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-6 pb-4 pt-6">
      <img src="/museudememes/assets/img/favicon-192.png" alt="" className="size-9 rounded-xl bg-white/10 p-1" />
      <div className="leading-tight">
        <p className="text-sm font-bold tracking-tight text-white">#MUSEUdeMEMES</p>
        <p className="text-[11px] text-brand-200/70">Área restrita</p>
      </div>
    </div>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { session, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="min-h-full lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-brand-600 lg:flex">
        <Brand />
        <Nav />
        <UserCard onSignOut={signOut} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-brand-100 bg-brand-50/85 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Abrir menu" className="rounded-xl p-2 text-brand-600 hover:bg-brand-100">
            <Menu className="size-5" />
          </button>
          <span className="text-sm font-bold text-brand-700">#MUSEUdeMEMES</span>
          <span className="size-9" />
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 lg:py-10">
          <div className="mb-8">
            <p className="text-sm text-brand-400">Olá, {session?.name.split(' ')[0]}</p>
            <h1 className="text-3xl font-bold tracking-tight text-brand-700">{pathname === '/acesso' ? 'Acesso ao dashboard' : pathname === '/respostas' ? 'Respostas Rápidas' : 'Painel do #MUSEUdeMEMES'}</h1>
          </div>
          {children}
        </main>
      </div>

      <div className={clsx('fixed inset-0 z-40 lg:hidden', open ? 'visible' : 'invisible')}>
        <div className={clsx('absolute inset-0 bg-brand-800/50 transition-opacity', open ? 'opacity-100' : 'opacity-0')} onClick={() => setOpen(false)} />
        <aside className={clsx('absolute inset-y-0 left-0 flex w-72 flex-col bg-brand-600 transition-transform', open ? 'translate-x-0' : '-translate-x-full')}>
          <button onClick={() => setOpen(false)} aria-label="Fechar menu" className="absolute right-3 top-4 rounded-xl p-2 text-white/80 hover:bg-white/10">
            <X className="size-5" />
          </button>
          <Brand />
          <Nav onNavigate={() => setOpen(false)} />
          <UserCard onSignOut={signOut} />
        </aside>
      </div>
    </div>
  )
}

function UserCard({ onSignOut }: { onSignOut: () => void }) {
  const { session } = useAuth()
  return (
    <div className="m-3 flex items-center gap-3 rounded-2xl bg-black/15 p-3">
      {session?.avatarUrl
        ? <img src={session.avatarUrl} alt="" className="size-9 rounded-full" />
        : <span className="size-9 rounded-full bg-white/15" />}
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-semibold text-white">{session?.name}</p>
        <p className="truncate text-[11px] text-brand-200/70">{session?.email}</p>
      </div>
      <button onClick={onSignOut} aria-label="Sair" title="Sair" className="rounded-lg p-2 text-brand-100 hover:bg-white/10 hover:text-white">
        <LogOut className="size-4" />
      </button>
    </div>
  )
}
