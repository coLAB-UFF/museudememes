import { useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, Copy, Mail, MessageSquareReply, PenLine } from 'lucide-react'
import { Card } from '@/components/ui'
import { STATS_URL } from '@/lib/config'
import type { SiteStats } from '@/lib/api'
import { ASSINATURA, CAMPOS, CATEGORIAS } from '@/lib/respostas'

const marcadores = (t: string) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
const preencher = (t: string, v: Record<string, string>) =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => v[k]?.trim() || `[${CAMPOS[k]?.label.toUpperCase() ?? k}]`)

const input = 'w-full rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm text-brand-700 outline-none focus:border-brand-500'
const botao = 'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition'

export function Respostas() {
  const [catId, setCatId] = useState(CATEGORIAS[0].id)
  const [modId, setModId] = useState(CATEGORIAS[0].modelos[0].id)
  const [valores, setValores] = useState<Record<string, string>>({})
  const [para, setPara] = useState('')
  const [copiado, setCopiado] = useState<'assunto' | 'texto' | null>(null)
  const mensagem = useRef<HTMLDivElement>(null)

  const site = useQuery({
    queryKey: ['site-stats'],
    queryFn: async () => (await (await fetch(`${STATS_URL}?t=${Date.now()}`, { cache: 'no-store' })).json()) as SiteStats,
  })

  const categoria = CATEGORIAS.find((c) => c.id === catId)!
  const modelo = categoria.modelos.find((m) => m.id === modId) ?? categoria.modelos[0]
  const campos = useMemo(() => [...new Set(['nome', ...marcadores(modelo.assunto + modelo.corpo)])], [modelo])
  const assunto = `[#MUSEUdeMEMES] ${preencher(modelo.assunto, valores)}`
  const paragrafos = preencher(modelo.corpo, valores).split(/\n{2,}/)
  const faltam = campos.filter((c) => !valores[c]?.trim())

  const marcar = (o: 'assunto' | 'texto') => { setCopiado(o); window.setTimeout(() => setCopiado(null), 2000) }
  const textoAtual = () => mensagem.current?.innerText.replace(/\n{3,}/g, '\n\n').trim() ?? ''

  async function copiarMensagem() {
    const texto = textoAtual()
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/plain': new Blob([texto], { type: 'text/plain' }),
        'text/html': new Blob([mensagem.current!.innerHTML], { type: 'text/html' }),
      })])
    } catch {
      await navigator.clipboard.writeText(texto)
    }
    marcar('texto')
  }

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <Card title="Montar resposta" icon={<PenLine className="size-4" />} className="lg:col-span-2 lg:self-start">
        <div className="space-y-4">
          <label className="block text-xs font-semibold text-brand-500">
            Assunto da solicitação
            <select className={`${input} mt-1`} value={catId} onChange={(e) => { setCatId(e.target.value); setModId(CATEGORIAS.find((c) => c.id === e.target.value)!.modelos[0].id) }}>
              {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>

          <div className="flex flex-wrap gap-2">
            {categoria.modelos.map((m) => (
              <button key={m.id} onClick={() => setModId(m.id)} aria-pressed={m.id === modelo.id}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${m.id === modelo.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-brand-200 text-brand-600 hover:bg-brand-50'}`}>
                {m.label}
              </button>
            ))}
          </div>

          {campos.map((id) => {
            const c = CAMPOS[id]
            const props = { className: `${input} mt-1`, value: valores[id] ?? '', placeholder: c.exemplo, onChange: (e: { target: { value: string } }) => setValores((v) => ({ ...v, [id]: e.target.value })) }
            return (
              <label key={id} className="block text-xs font-semibold text-brand-500">
                {c.label}
                {c.tipo === 'longo' ? <textarea rows={4} {...props} />
                  : c.tipo === 'dataset' ? (
                    <select {...props}>
                      <option value="">Escolha…</option>
                      {site.data?.datasets?.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  ) : <input {...props} />}
              </label>
            )
          })}

          <label className="block text-xs font-semibold text-brand-500">
            E-mail de quem vai receber (opcional)
            <input type="email" className={`${input} mt-1`} value={para} onChange={(e) => setPara(e.target.value)} />
          </label>
        </div>
      </Card>

      <Card title="Mensagem pronta" icon={<MessageSquareReply className="size-4" />} className="lg:col-span-3 lg:self-start">
        {faltam.length > 0 && <p className="mb-3 rounded-xl bg-sun/15 px-3 py-2 text-xs text-brand-700">Falta preencher: {faltam.map((f) => CAMPOS[f].label.toLowerCase()).join(', ')}.</p>}
        <p className="text-xs font-semibold text-brand-400">Assunto</p>
        <p className="mb-3 text-sm font-semibold text-brand-700">{assunto}</p>

        {/* A chave recria o texto quando o modelo ou os campos mudam; antes de copiar dá para ajustar à mão. */}
        <div key={assunto + paragrafos.join('|')} ref={mensagem} contentEditable suppressContentEditableWarning
          className="rounded-2xl border border-brand-100 bg-white p-5 text-sm leading-relaxed outline-none focus:border-brand-400"
          style={{ fontFamily: 'Arial, Helvetica, sans-serif', color: '#2b2840' }}>
          {paragrafos.map((p, i) => <p key={i} style={{ margin: '0 0 14px', whiteSpace: 'pre-wrap' }}>{p}</p>)}
          <p style={{ margin: 0, paddingTop: 12, borderTop: '3px solid #433f62' }}>
            {ASSINATURA.map((l, i) => (
              <span key={i} style={i === 1 ? { fontWeight: 700, color: '#433f62' } : i > 1 ? { fontSize: 12, color: '#6b6785' } : undefined}>{l}<br /></span>
            ))}
          </p>
        </div>
        <p className="mt-2 text-[11px] text-brand-400">Você pode ajustar o texto direto na caixa. Mudar os campos ao lado desfaz os ajustes.</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={copiarMensagem} className={`${botao} bg-brand-600 text-white hover:bg-brand-700`}>
            {copiado === 'texto' ? <Check className="size-4" /> : <Copy className="size-4" />} Copiar mensagem
          </button>
          <button onClick={() => navigator.clipboard.writeText(assunto).then(() => marcar('assunto'))} className={`${botao} border border-brand-200 text-brand-600 hover:bg-brand-50`}>
            {copiado === 'assunto' ? <Check className="size-4" /> : <Copy className="size-4" />} Copiar assunto
          </button>
          <button onClick={() => { window.location.href = `mailto:${encodeURIComponent(para).replace('%40', '@')}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(textoAtual())}` }}
            className={`${botao} border border-brand-200 text-brand-600 hover:bg-brand-50`}>
            <Mail className="size-4" /> Abrir no e-mail
          </button>
        </div>
      </Card>
    </div>
  )
}
