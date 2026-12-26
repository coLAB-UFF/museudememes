import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Info, KeyRound, Mail, ShieldCheck, Trash2, UserPlus } from 'lucide-react'
import { Card, ErrorNote, Skeleton, errMsg } from '@/components/ui'
import { addAdmin, ADMINS_PATH, cleanLabel, parseAdmins, removeAdmin } from '@/lib/admins'
import { useAuth } from '@/lib/auth'
import { loadConfig } from '@/lib/config'
import { getRepoFile, putRepoFile } from '@/lib/github'
import { sha256Hex } from '@/lib/hash'

const field = 'w-full rounded-xl border border-brand-100 bg-white px-3.5 py-2.5 text-sm text-brand-700 outline-none transition placeholder:text-brand-200 focus:border-brand-400 focus:ring-4 focus:ring-brand-100'

export function Acesso() {
  const { session } = useAuth()
  const qc = useQueryClient()
  const [email, setEmail] = useState('')
  const [label, setLabel] = useState('')
  const [done, setDone] = useState<string | null>(null)
  const [invalid, setInvalid] = useState<string | null>(null)

  const file = useQuery({
    queryKey: ['admins-file'],
    queryFn: async () => getRepoFile(session!.token, await loadConfig(), ADMINS_PATH),
    staleTime: 0,
  })
  const myHash = useQuery({ queryKey: ['my-hash'], queryFn: () => sha256Hex(session!.email.trim().toLowerCase()), staleTime: Infinity })

  const save = useMutation({
    mutationFn: async (change: { kind: 'add'; hash: string; label: string } | { kind: 'remove'; hash: string }) => {
      const cfg = await loadConfig()
      const current = await getRepoFile(session!.token, cfg, ADMINS_PATH)
      const next = change.kind === 'add' ? addAdmin(current.text, change.hash, change.label) : removeAdmin(current.text, change.hash)
      const msg = change.kind === 'add'
        ? `Dashboard: autoriza novo acesso (${change.hash.slice(0, 8)})`
        : `Dashboard: remove acesso (${change.hash.slice(0, 8)})`
      await putRepoFile(session!.token, cfg, ADMINS_PATH, next, current.sha, msg)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admins-file'] }),
  })

  const entries = file.data ? parseAdmins(file.data.text) : []

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setDone(null); setInvalid(null)
    const clean = email.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(clean)) { setInvalid('Informe um e-mail válido.'); return }
    const nick = cleanLabel(label)
    if (nick.includes('@')) { setInvalid('O nome não pode conter e-mail: o repositório é público.'); return }
    try {
      await save.mutateAsync({ kind: 'add', hash: await sha256Hex(clean), label: nick })
      setEmail(''); setLabel('')
      setDone('Acesso autorizado. Entra no ar em 1 a 3 minutos, quando o site terminar de publicar.')
    } catch { /* erro mostrado abaixo */ }
  }

  async function onRemove(hash: string, name: string) {
    if (!window.confirm(`Remover o acesso de ${name || 'este e-mail'}? A pessoa não consegue mais entrar no dashboard.`)) return
    setDone(null)
    try {
      await save.mutateAsync({ kind: 'remove', hash })
      setDone('Acesso removido. Vale quando o site terminar de publicar (1 a 3 minutos).')
    } catch { /* erro mostrado abaixo */ }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <Card title="Autorizar novo acesso" icon={<UserPlus className="size-4" />}>
          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-brand-600"><Mail className="size-3.5" /> E-mail</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pessoa@exemplo.com" className={field} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-brand-600">Nome <span className="font-normal text-brand-400">(opcional, aparece só aqui)</span></span>
              <input type="text" maxLength={40} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ex.: Ana, coordenação" className={field} />
            </label>
            <button
              type="submit"
              disabled={save.isPending}
              className="w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {save.isPending ? 'Salvando…' : 'Autorizar acesso'}
            </button>
          </form>

          {invalid && <div className="mt-4"><ErrorNote>{invalid}</ErrorNote></div>}
          {save.isError && <div className="mt-4"><ErrorNote>{errMsg(save.error)}</ErrorNote></div>}
          {done && !save.isError && <p className="mt-4 rounded-2xl bg-ok/10 px-4 py-3 text-sm text-ok">{done}</p>}

          <div className="mt-5 space-y-2 rounded-2xl bg-brand-50 p-4 text-xs leading-relaxed text-brand-500">
            <p className="flex gap-2"><KeyRound className="mt-0.5 size-3.5 shrink-0" /> <span>A pessoa também precisa de um token do GitHub com permissão de escrita no repositório (<em>Contents: leitura e escrita</em>). Sem isso, o e-mail passa, mas o login é recusado.</span></p>
            <p className="flex gap-2"><ShieldCheck className="mt-0.5 size-3.5 shrink-0" /> <span>O repositório é público: guardamos só o código (hash) do e-mail, nunca o endereço. O nome opcional é gravado em texto, então não use dados sensíveis.</span></p>
          </div>
        </Card>
      </div>

      <div className="lg:col-span-3">
        <Card title="Quem tem acesso" icon={<ShieldCheck className="size-4" />} action={<span className="text-xs text-brand-400">{file.data ? `${entries.length} ${entries.length === 1 ? 'pessoa' : 'pessoas'}` : ''}</span>}>
          {file.isLoading && <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>}
          {file.isError && <ErrorNote>{errMsg(file.error)}</ErrorNote>}
          <ul className="divide-y divide-brand-50">
            {entries.map((en) => {
              const me = en.hash === myHash.data
              return (
                <li key={en.hash} className="flex items-center gap-3 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-600">
                    {(en.label || '?').charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-semibold text-brand-700">
                      <span className="truncate">{en.label || 'E-mail sem nome'}</span>
                      {me && <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-600">você</span>}
                    </span>
                    <span className="block text-[11px] tabular-nums text-brand-400" title={en.hash}>{en.hash.slice(0, 8)}…{en.hash.slice(-6)}</span>
                  </span>
                  <button
                    onClick={() => onRemove(en.hash, en.label)}
                    disabled={me || save.isPending}
                    title={me ? 'Você não pode remover o próprio acesso' : 'Remover acesso'}
                    aria-label="Remover acesso"
                    className="rounded-lg p-2 text-brand-400 transition hover:bg-bad/10 hover:text-bad disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-brand-400"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 flex gap-2 text-xs text-brand-400"><Info className="mt-0.5 size-3.5 shrink-0" /> Cada mudança vira um commit no repositório e só vale depois que o site é publicado de novo.</p>
        </Card>
      </div>
    </div>
  )
}
